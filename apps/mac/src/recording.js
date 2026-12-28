const fs = require('node:fs');
const path = require('node:path');

const two = (number) => String(number).padStart(2, '0');

/** "2026-12-28 at 12.05.09", the way macOS names its own screen recordings. */
function stamp(date) {
  const day = [date.getFullYear(), two(date.getMonth() + 1), two(date.getDate())].join('-');
  return `${day} at ${[date.getHours(), date.getMinutes(), date.getSeconds()].map(two).join('.')}`;
}

/**
 * Creates the video file of a recording. It is written as the video arrives, so a crash loses seconds, not the take.
 * Throws when the file cannot be created. A later failure, such as a full disk, is thrown by `write`.
 */
function openRecording(folder, title, now = new Date()) {
  fs.mkdirSync(folder, { recursive: true });
  // A file name cannot hold these.
  const name = (title || 'Untitled').replace(/[/:]/g, '-').slice(0, 100);
  const file = path.join(folder, `${name} ${stamp(now)}.mp4`);
  const handle = fs.openSync(file, 'wx');
  let written = 0;
  return {
    file,
    write(data) {
      written += fs.writeSync(handle, data);
    },
    /** Closes the file. Gives its place, or null when there was nothing to keep. */
    end() {
      fs.closeSync(handle);
      if (written > 0) return file;
      fs.unlinkSync(file);
      return null;
    },
  };
}

module.exports = { openRecording };
