const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const readline = require('node:readline');
const { after, before, test } = require('node:test');
const { serveScripts, setupFor } = require('./ai-apps');

const HELPER = path.join(__dirname, '../build', process.arch, 'ReadScriptHelper');
const MODERN = {
  'io.modelcontextprotocol/protocolVersion': '2026-07-28',
  'io.modelcontextprotocol/clientCapabilities': {},
};

const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'readscript-'));
const socket = path.join(folder, 'scripts.sock');
let server;
const asked = [];

before(async () => {
  fs.writeFileSync(socket, 'left behind by an app that was stopped by force');
  server = serveScripts(socket, async (request) => {
    asked.push(request);
    if (request.tool === 'read_script') throw new Error('Broken on purpose');
    return request.tool === 'list_scripts' ? { text: 'Grüße, “evening” 🎤\nline two' } : { error: 'No such script' };
  });
  await new Promise((resolve) => server.once('listening', resolve));
});
after(() => {
  server.close();
  fs.rmSync(folder, { recursive: true });
});

/** Runs the helper as an AI app does, and gives its answers by id. */
function talk(messages, socketPath = socket) {
  return new Promise((resolve) => {
    const child = spawn(HELPER, ['mcp', socketPath], { stdio: ['pipe', 'pipe', 'inherit'] });
    const answers = [];
    readline.createInterface({ input: child.stdout }).on('line', (line) => answers.push(JSON.parse(line)));
    child.on('close', () => resolve(answers));
    child.stdin.end(messages.map((message) => (typeof message === 'string' ? message : JSON.stringify({ jsonrpc: '2.0', ...message }))).join('\n') + '\n');
  });
}
const call = (name, input = {}, id = 1) => ({ id, method: 'tools/call', params: { name, arguments: input } });

test('an app that follows the current protocol finds the tools without a handshake', async () => {
  const [discover, list] = await talk([
    { id: 'd', method: 'server/discover', params: { _meta: MODERN } },
    { id: 2, method: 'tools/list', params: { _meta: MODERN } },
  ]);
  assert.equal(discover.id, 'd');
  assert.deepEqual(discover.result.supportedVersions, ['2026-07-28']);
  assert.equal(discover.result.resultType, 'complete');
  assert.equal(list.result.resultType, 'complete');
  assert.ok(list.result.ttlMs > 0);
  assert.equal(list.result.cacheScope, 'public');
  assert.deepEqual(
    list.result.tools.map(({ name }) => name),
    ['list_scripts', 'read_script', 'create_script', 'update_script', 'start_script'],
  );
});

test('an older app can start with the handshake it knows', async () => {
  const [hello, list] = await talk([
    { id: 0, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } } },
    { method: 'notifications/initialized' },
    { id: 1, method: 'tools/list' },
  ]);
  assert.equal(hello.result.protocolVersion, '2025-06-18');
  assert.equal(hello.result.serverInfo.name, 'readscript');
  assert.equal(list.result.tools.length, 5);
  assert.equal('resultType' in list.result, false);
});

test('an unknown protocol version, method, tool or message gets the matching error', async () => {
  const answers = await talk([
    { id: 1, method: 'tools/list', params: { _meta: { ...MODERN, 'io.modelcontextprotocol/protocolVersion': '1900-01-01' } } },
    { id: 2, method: 'resources/list' },
    call('delete_script', {}, 3),
    'not json',
  ]);
  assert.deepEqual(answers.map(({ error }) => error.code), [-32022, -32601, -32602, -32700]);
  assert.ok(answers[0].error.data.supported.includes('2026-07-28'));
});

test('a tool call reaches the app and its answer comes back unchanged', async () => {
  asked.length = 0;
  const content = `${'Long line. '.repeat(20_000)}\nEnd “quoted” 🎤`;
  const [list, create] = await talk([call('list_scripts'), call('create_script', { title: 'Talk', content }, 2)]);
  assert.deepEqual(list.result, { content: [{ type: 'text', text: 'Grüße, “evening” 🎤\nline two' }], isError: false });
  assert.deepEqual(asked[1], { tool: 'create_script', input: { title: 'Talk', content } });
  assert.deepEqual(create.result, { content: [{ type: 'text', text: 'No such script' }], isError: true });
});

test('a failure inside the app is told to the AI app', async () => {
  const [answer] = await talk([call('read_script')]);
  assert.equal(answer.result.isError, true);
  assert.match(answer.result.content[0].text, /Broken on purpose/);
});

test('without the app, the answer says to open it', async () => {
  const [answer] = await talk([call('list_scripts')], path.join(folder, 'nobody.sock'));
  assert.equal(answer.result.isError, true);
  assert.match(answer.result.content[0].text, /Open the ReadScript app/);
});

test('only this user can reach the socket, and a caller that leaves early does no harm', async () => {
  assert.equal(fs.statSync(socket).mode & 0o777, 0o600);
  await new Promise((resolve) => {
    const caller = net.connect(socket, () => {
      caller.write('{"tool":"list_scripts"}\n');
      caller.destroy();
    });
    caller.on('close', resolve);
  });
  const [answer] = await talk([call('list_scripts')]);
  assert.equal(answer.result.isError, false);
});

test('the setup names the helper by its full path', () => {
  const helper = '/Applications/Read Script.app/Contents/Resources/ReadScriptHelper';
  assert.equal(setupFor('claude-code', helper), `claude mcp add --scope user readscript -- '${helper}' mcp`);
  assert.equal(setupFor('codex', helper), `codex mcp add readscript -- '${helper}' mcp`);
  assert.deepEqual(JSON.parse(setupFor('json', helper)), { mcpServers: { readscript: { command: helper, args: ['mcp'] } } });
});
