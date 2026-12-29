const assert = require('node:assert/strict');
const bounds = require('../board-fullscreen.js');
const screen = { width: 1133, height: 744 };
const viewport = { ...screen, scale: 1, offsetTop: 0 };
const shifted = { top: -60, height: 684 };
for (let i = 0; i < 3; i++) {
  assert.deepEqual(bounds(shifted, { ...viewport, height: 684 }, true, screen), {
    top: 60,
    height: 744,
  });
  assert.deepEqual(bounds(shifted, { ...viewport, height: 684 }, false, screen), {
    top: 60,
    height: null,
  });
  assert.deepEqual(bounds({ top: 0, height: 684 }, { ...viewport, height: 684 }, false, screen), {
    top: 0,
    height: null,
  });
}
assert.deepEqual(bounds({ top: 0, height: 744 }, { ...viewport, offsetTop: 48 }, true, screen), {
  top: 0,
  height: null,
});
assert.equal(bounds(shifted, { ...viewport, scale: 2 }, true, screen), null);
assert.deepEqual(bounds({ top: 0, height: 744 }, viewport, true, screen), { top: 0, height: null });

// Leave windowed offsets intact, but do not apply them again on entry.
for (const offsetTop of [60, 32, 0]) {
  const moving = { ...viewport, height: 684, offsetTop };
  assert.deepEqual(bounds({ top: 0, height: 744 }, moving, true, screen), { top: 0, height: null });
  assert.deepEqual(bounds({ top: 0, height: 684 }, moving, false, screen), {
    top: offsetTop,
    height: null,
  });
}

// iPad Safari reports portrait screen dimensions even in landscape.
// Keep the actual usable height when the browser reserves system bars.
for (const height of [684, 744]) {
  assert.deepEqual(
    bounds({ top: 0, height }, { ...viewport, height }, true, { width: 744, height: 1133 }),
    { top: 0, height: null },
  );
}
console.log('PASS board bounds and fullscreen exit');
