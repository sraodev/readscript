const assert = require('node:assert/strict');
const { test } = require('node:test');
const { rendererFile } = require('./renderer-files');

const files = new Set(['/app/mac.html', '/app/mac/island.html', '/app/_next/static/a.js', '/etc/passwd']);
const find = (pathname) => rendererFile('/app', pathname, (file) => files.has(file));

test('a page path maps to its exported html file', () => {
  assert.equal(find('/mac'), '/app/mac.html');
  assert.equal(find('/mac/island'), '/app/mac/island.html');
});

test('an asset path maps to the file itself', () => {
  assert.equal(find('/_next/static/a.js'), '/app/_next/static/a.js');
});

test('a path cannot leave the folder', () => {
  assert.equal(find('/../etc/passwd'), null);
  assert.equal(find('/%2e%2e/%2e%2e/etc/passwd'), null);
});

test('unknown and malformed paths give nothing', () => {
  assert.equal(find('/missing'), null);
  assert.equal(find('/%E0%A4%A'), null);
});
