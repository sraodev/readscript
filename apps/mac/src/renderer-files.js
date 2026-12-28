const fs = require('node:fs');
const path = require('node:path');

const isFile = (file) => fs.statSync(file, { throwIfNoEntry: false })?.isFile() ?? false;

/**
 * Maps a URL path of the app to a file of the exported screens, or null.
 * The export names a page "/mac/island" as "mac/island.html".
 */
function rendererFile(root, pathname, exists = isFile) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  // Normalizing from "/" removes any ".." before the path is joined to the folder.
  const base = path.join(root, path.posix.normalize(`/${decoded}`));
  return [base, `${base}.html`, path.join(base, 'index.html')].find(exists) ?? null;
}

module.exports = { rendererFile };
