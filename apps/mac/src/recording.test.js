const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const { openRecording } = require('./recording');

const folder = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'readscript-')), 'ReadScript');
const NOON = new Date(2026, 11, 28, 12, 5, 9);

test('a video is written as it arrives, under the title and the time', () => {
  const recording = openRecording(folder(), 'Dinner: 10/12', NOON);
  assert.equal(path.basename(recording.file), 'Dinner- 10-12 2026-12-28 at 12.05.09.mp4');
  recording.write(Buffer.from('one '));
  recording.write(Buffer.from('two'));
  assert.equal(recording.end(), recording.file);
  assert.equal(fs.readFileSync(recording.file, 'utf8'), 'one two');
});

test('a script without a title still gets a file name', () => {
  const recording = openRecording(folder(), '', NOON);
  assert.equal(path.basename(recording.file), 'Untitled 2026-12-28 at 12.05.09.mp4');
  return recording.end();
});

test('a video that never got any picture leaves no file', () => {
  const recording = openRecording(folder(), 'Hello', NOON);
  assert.equal(recording.end(), null);
  assert.equal(fs.existsSync(recording.file), false);
});

test('a video already there is never replaced', async () => {
  const place = folder();
  const first = openRecording(place, 'Hello', NOON);
  first.write(Buffer.from('first'));
  await first.end();
  assert.throws(() => openRecording(place, 'Hello', NOON), { code: 'EEXIST' });
  assert.equal(fs.readFileSync(first.file, 'utf8'), 'first');
});

test('a folder that cannot be written says so at once', () => {
  assert.throws(() => openRecording('/dev/null/videos', 'Hello', NOON));
});
