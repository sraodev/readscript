const fs = require('node:fs');
const net = require('node:net');
const readline = require('node:readline');

/**
 * Answers `ReadScriptHelper mcp`, the program that AI apps start. Each connection brings one
 * request as a line of JSON and gets one line back: {text} or {error}.
 * The socket is a file only this Mac user can open. Nothing listens on the network.
 */
function serveScripts(file, answer) {
  // An app that was stopped by force leaves its socket behind.
  fs.rmSync(file, { force: true });
  const server = net.createServer((connection) => {
    // The AI app may leave before its answer is ready.
    connection.on('error', () => connection.destroy());
    const lines = readline.createInterface({ input: connection });
    lines.on('error', () => {});
    lines.once('line', async (line) => {
      let reply;
      try {
        reply = await answer(JSON.parse(line));
      } catch (error) {
        reply = { error: `ReadScript could not do this: ${error.message}` };
      }
      connection.end(`${JSON.stringify(reply)}\n`);
    });
  });
  server.on('error', (error) => console.error('AI apps cannot reach ReadScript:', error.message));
  server.listen(file, () => fs.chmodSync(file, 0o600));
  return server;
}

/** What to paste to connect an AI app: a command for the Terminal, or the JSON most other apps read. */
function setupFor(target, helper) {
  const quoted = `'${helper.replaceAll("'", "'\\''")}'`;
  if (target === 'claude-code') return `claude mcp add --scope user readscript -- ${quoted} mcp`;
  if (target === 'codex') return `codex mcp add readscript -- ${quoted} mcp`;
  return JSON.stringify({ mcpServers: { readscript: { command: helper, args: ['mcp'] } } }, null, 2);
}

module.exports = { serveScripts, setupFor };
