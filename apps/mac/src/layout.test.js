const assert = require('node:assert/strict');
const { test } = require('node:test');
const { placeIsland, placeScreen } = require('./layout');

const laptop = { id: 1, bounds: { x: 0, y: 0, width: 1512, height: 982 }, workArea: { x: 0, y: 33, width: 1512, height: 949 } };
const monitor = { id: 2, bounds: { x: 1512, y: 0, width: 1920, height: 1080 }, workArea: { x: 1512, y: 25, width: 1920, height: 1055 } };
const notch = { width: 185, height: 32 };

test('the Island is centred at the very top of the display with a notch', () => {
  const placed = placeIsland([laptop], 1, [{ id: 1, notch }]);
  assert.deepEqual(placed.notch, notch);
  assert.deepEqual(placed.bounds, { x: 476, y: 0, width: 560, height: 340 });
});

test('the Island stays on the notch display when another display is the main one', () => {
  const placed = placeIsland([monitor, laptop], 2, [{ id: 2 }, { id: 1, notch }]);
  assert.equal(placed.bounds.x, 476);
  assert.equal(placed.bounds.y, 0);
});

test('without a notch the bar floats below the menu bar of the main display', () => {
  const placed = placeIsland([laptop, monitor], 2, [{ id: 1 }, { id: 2 }]);
  assert.equal(placed.notch, null);
  assert.deepEqual(placed.bounds, { x: 1512 + 680, y: 25 + 17, width: 560, height: 340 });
});

test('the bar is still placed when the notch size could not be read', () => {
  const placed = placeIsland([laptop], 1, []);
  assert.equal(placed.notch, null);
  assert.equal(placed.bounds.y, 33 + 17);
});

test('full screen fills the display the pointer is on', () => {
  assert.deepEqual(placeScreen([laptop, monitor], 1, 'full', 2), monitor.bounds);
});

test('a glass teleprompter uses the second display, or the only one', () => {
  assert.deepEqual(placeScreen([laptop, monitor], 1, 'glass', 1), monitor.bounds);
  assert.deepEqual(placeScreen([laptop], 1, 'glass', 1), laptop.bounds);
});
