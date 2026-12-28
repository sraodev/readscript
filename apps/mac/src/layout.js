// Where the reading windows go. All sizes are in points.

// The Island window is a fixed transparent area; the Island is drawn inside it and changes size there.
const ISLAND_WINDOW = { width: 560, height: 340 };
// Space between the menu bar and the floating bar on a screen without a notch.
const BAR_GAP = 17;

/**
 * The Island sits over the camera notch. Without a notch on any display,
 * it becomes a floating bar below the menu bar of the main display.
 * @param {Electron.Display[]} displays
 * @param {number} primaryId
 * @param {{id: number, notch?: {width: number, height: number}}[]} screens from the helper
 */
function placeIsland(displays, primaryId, screens) {
  const notchOf = (display) => screens.find((screen) => screen.id === display.id)?.notch ?? null;
  const display =
    displays.find((candidate) => notchOf(candidate)) ??
    displays.find((candidate) => candidate.id === primaryId) ??
    displays[0];
  const notch = notchOf(display);
  return {
    notch,
    bounds: {
      x: display.bounds.x + Math.round((display.bounds.width - ISLAND_WINDOW.width) / 2),
      y: notch ? display.bounds.y : display.workArea.y + BAR_GAP,
      ...ISLAND_WINDOW,
    },
  };
}

/**
 * Full screen fills the display the pointer is on. A glass teleprompter is a
 * second screen, so that mode prefers a display other than the main one.
 * @param {Electron.Display[]} displays
 * @param {number} primaryId
 * @param {'full' | 'glass'} mode
 * @param {number} pointerDisplayId
 */
function placeScreen(displays, primaryId, mode, pointerDisplayId) {
  const wanted =
    mode === 'glass'
      ? displays.find((display) => display.id !== primaryId)
      : displays.find((display) => display.id === pointerDisplayId);
  return (wanted ?? displays[0]).bounds;
}

module.exports = { placeIsland, placeScreen };
