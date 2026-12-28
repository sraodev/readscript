const fs = require('node:fs');

const DEFAULTS = {
  mode: 'island', // 'island' | 'full' | 'glass'
  voice: true, // follow the speaker's voice; otherwise scroll at `wpm`
  wpm: 150,
  textScale: 1,
  countdown: true,
  clicker: false,
  typeface: 'sans', // 'sans' | 'serif' | 'mono'
  textColor: '#ffffff',
  background: '#000000',
  upsideDown: false,
  aiApps: false, // AI apps may read, write and start scripts
  record: false, // film the speaker while the script is read
  hideIsland: true, // leave the Island out of screen sharing, recordings and screenshots
  remote: false, // a phone on the same network may start, pause and steer the script
};

/** Settings shared by every window, kept in one JSON file. */
function createSettings(file) {
  let current = { ...DEFAULTS };
  try {
    current = { ...DEFAULTS, ...JSON.parse(fs.readFileSync(file, 'utf8')) };
  } catch (error) {
    // No file yet is the normal first run. Anything else is worth knowing about.
    if (error.code !== 'ENOENT') console.error(`Could not read ${file}:`, error.message);
  }
  return {
    get: () => current,
    set(patch) {
      const known = Object.fromEntries(Object.entries(patch).filter(([key]) => key in DEFAULTS));
      current = { ...current, ...known };
      fs.writeFileSync(file, JSON.stringify(current, null, 2));
      return current;
    },
  };
}

module.exports = { createSettings };
