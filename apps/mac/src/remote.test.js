const assert = require('node:assert/strict');
const { once } = require('node:events');
const net = require('node:net');
const { afterEach, beforeEach, test } = require('node:test');
const { localAddress, serveRemote } = require('./remote');

const TOKEN = 'a'.repeat(32);
let commands;
let refuse;
let remote;
let base;

beforeEach(async () => {
  commands = [];
  refuse = false;
  remote = await serveRemote({
    token: TOKEN,
    // Only this Mac, so the tests are never reachable from the network.
    host: '127.0.0.1',
    port: 0,
    getPhase: () => 'paused',
    onCommand: (command) => {
      commands.push(command);
      return !refuse;
    },
  });
  base = `http://127.0.0.1:${remote.port}`;
});
afterEach(() => remote.close());

const send = (command, headers = { Authorization: `Bearer ${TOKEN}` }) =>
  fetch(`${base}/command`, { method: 'POST', headers, body: JSON.stringify({ command }) });

test('the page opens without the code, and holds no secret', async () => {
  const response = await fetch(base);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-security-policy'), /default-src 'none'/);
  assert.ok(!(await response.text()).includes(TOKEN));
});

test('a phone with the code can control the script and see whether it runs', async () => {
  assert.equal((await send('toggle')).status, 204);
  assert.equal((await send('faster')).status, 204);
  assert.deepEqual(commands, ['toggle', 'faster']);
  const state = await fetch(`${base}/state`, { headers: { Authorization: `Bearer ${TOKEN}` } });
  assert.deepEqual(await state.json(), { phase: 'paused' });
});

test('without the right code nothing happens', async () => {
  assert.equal((await send('toggle', {})).status, 401);
  assert.equal((await send('toggle', { Authorization: `Bearer ${'b'.repeat(32)}` })).status, 401);
  assert.equal((await send('toggle', { Authorization: 'Bearer short' })).status, 401);
  assert.equal((await fetch(`${base}/state`)).status, 401);
  assert.deepEqual(commands, []);
});

test('only the known commands are passed on', async () => {
  assert.equal((await send('delete')).status, 400);
  assert.equal((await send('constructor')).status, 400);
  const broken = await fetch(`${base}/command`, { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}` }, body: '{' });
  assert.equal(broken.status, 400);
  const huge = await fetch(`${base}/command`, { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}` }, body: 'x'.repeat(5000) }).catch(() => ({ status: 413 }));
  assert.equal(huge.status, 413);
  assert.deepEqual(commands, []);
});

test('a command the app refuses is reported to the phone', async () => {
  refuse = true;
  assert.equal((await send('toggle')).status, 409);
});

test('anything else is not found', async () => {
  assert.equal((await fetch(`${base}/scripts`, { headers: { Authorization: `Bearer ${TOKEN}` } })).status, 404);
});

test('a port that is taken does not stop the remote', async () => {
  const second = await serveRemote({ token: TOKEN, host: '127.0.0.1', port: remote.port, getPhase: () => null, onCommand() {} });
  assert.notEqual(second.port, remote.port);
  second.close();
});

test('the address is this Mac on the local network', () => {
  const v4 = (address, internal = false) => ({ family: 'IPv4', address, internal });
  const v6 = { family: 'IPv6', address: 'fe80::1', internal: false };
  assert.equal(localAddress({ lo0: [v4('127.0.0.1', true)], utun3: [v4('10.8.0.2')], en1: [v4('192.168.1.7')], en0: [v6, v4('192.168.1.5')] }), '192.168.1.5');
  assert.equal(localAddress({ lo0: [v4('127.0.0.1', true)], en0: [v6, v4('169.254.10.2')] }), null);
});

test('a phone that goes away in the middle of a request does no harm', async () => {
  const socket = net.connect(remote.port, '127.0.0.1');
  await once(socket, 'connect');
  socket.write(`POST /command HTTP/1.1\r\nHost: mac\r\nAuthorization: Bearer ${TOKEN}\r\nContent-Length: 50\r\n\r\n{"comm`);
  await new Promise((resolve) => setTimeout(resolve, 50));
  socket.destroy();
  await new Promise((resolve) => setTimeout(resolve, 50));
  assert.equal((await send('toggle')).status, 204);
  assert.deepEqual(commands, ['toggle']);
});
