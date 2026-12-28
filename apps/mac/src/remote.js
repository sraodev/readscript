const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');

const COMMANDS = new Set(['toggle', 'slower', 'faster', 'back', 'previousSection', 'nextSection']);
const MAX_BODY = 1024;
const PAGE = fs.readFileSync(path.join(__dirname, 'remote.html'));
// The page is one file with its own style and script, and may only talk to this server.
const PAGE_HEADERS = {
  'Content-Type': 'text/html; charset=utf-8',
  'Content-Security-Policy':
    "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'Cache-Control': 'no-store',
};

function allowed(request, token) {
  const given = Buffer.from(request.headers.authorization ?? '');
  const expected = Buffer.from(`Bearer ${token}`);
  return given.length === expected.length && crypto.timingSafeEqual(given, expected);
}

/** The command in the request, or the status to refuse it with. */
async function readCommand(request) {
  // Broken JSON, or a phone that went away before all of it arrived.
  try {
    let body = '';
    for await (const chunk of request) {
      body += chunk;
      if (body.length > MAX_BODY) return { status: 413 };
    }
    const { command } = JSON.parse(body);
    return COMMANDS.has(command) ? { command } : { status: 400 };
  } catch {
    return { status: 400 };
  }
}

/**
 * Lets a phone on the same network start, pause and steer the script. It never gets the text of a script.
 * Whoever knows `token` may use it, so it travels in the part of the address that browsers do not send.
 * `onCommand` returns false to refuse a command.
 */
function serveRemote({ token, host, port, getPhase, onCommand }) {
  const server = http.createServer(async (request, response) => {
    const reply = (status, headers = {}, body) => response.writeHead(status, headers).end(body);
    const route = `${request.method} ${request.url}`;
    if (route === 'GET /') return reply(200, PAGE_HEADERS, PAGE);
    if (!allowed(request, token)) return reply(401);
    if (route === 'GET /state') {
      return reply(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, JSON.stringify({ phase: getPhase() }));
    }
    if (route === 'POST /command') {
      const { command, status } = await readCommand(request);
      if (status) return reply(status, { Connection: 'close' });
      return reply(onCommand(command) === false ? 409 : 204);
    }
    return reply(404);
  });
  return new Promise((resolve, reject) => {
    const listening = () =>
      resolve({
        port: server.address().port,
        close() {
          server.close();
          server.closeAllConnections();
        },
      });
    server.once('error', (error) => {
      if (error.code !== 'EADDRINUSE') return reject(error);
      // Another app has the usual port, so any free one has to do.
      server.once('error', reject);
      server.listen(0, host);
    });
    server.once('listening', listening);
    server.listen(port, host);
  });
}

/** This Mac's address on the local network, or null when it is on none. */
function localAddress(interfaces = os.networkInterfaces()) {
  const names = Object.keys(interfaces).filter((name) => name.startsWith('en')).sort();
  for (const name of names) {
    const found = interfaces[name].find(({ family, internal, address }) => family === 'IPv4' && !internal && !address.startsWith('169.254.'));
    if (found) return found.address;
  }
  return null;
}

module.exports = { localAddress, serveRemote };
