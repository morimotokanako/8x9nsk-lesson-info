// Optional browser regression check. Run with Playwright and a local HTTP server.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
async function test() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 1133, height: 744 },
      deviceScaleFactor: 2,
      hasTouch: true,
    });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/data/lessons.json', (route) =>
      route.fulfill({
        json: {
          schemaVersion: 1,
          status: 'ready',
          timezone: 'Asia/Tokyo',
          updatedAt: new Date().toISOString(),
          validUntil: new Date(Date.now() + 3600000).toISOString(),
          lessons: [],
        },
      }),
    );
    await page.goto(process.argv[2] || 'http://127.0.0.1:8000/board.html');
    const tap = (name) => page.getByRole('button', { name, exact: true }).tap();
    const menu = () => page.touchscreen.tap(230, 180);
    await page.waitForFunction(() => document.title.includes('ありません'));
    const check = async (full) => {
      await page.waitForFunction((f) => !!document.fullscreenElement === f, full);
      await page.waitForTimeout(1350);
      const values = await page.evaluate(() => {
        const r = document.querySelector('main').getBoundingClientRect();
        const a = document.querySelector('article').getBoundingClientRect();
        return [
          r.left,
          r.top,
          innerWidth - r.right,
          innerHeight - r.bottom,
          a.top,
          innerHeight - a.bottom,
          scrollY,
        ];
      });
      console.log(full ? 'fullscreen' : 'normal', values);
      assert(values.slice(0, 4).every((v) => Math.abs(v) < 1));
      assert(Math.abs(values[4] - values[5]) < 1 && values[4] > 0);
      assert.equal(values[6], 0);
    };
    await check(false);
    for (let i = 0; i < 3; i++) {
      if (i === 1) {
        await menu();
        await tap('手動切替');
        await tap('初級');
      }
      await menu();
      await tap('全画面表示');
      // Reproduce the toolbar changing its offset while already fullscreen.
      if (i === 0) {
        await page.waitForFunction(() => !!document.fullscreenElement);
        for (const offset of [60, 32, 0]) {
          const top = await page.evaluate(async (value) => {
            Object.defineProperty(visualViewport, 'offsetTop', {
              configurable: true,
              get: () => value,
            });
            visualViewport.dispatchEvent(new Event('resize'));
            await new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            );
            return document.querySelector('main').getBoundingClientRect().top;
          }, offset);
          assert(Math.abs(top) < 1);
        }
        await page.evaluate(() => {
          delete visualViewport.offsetTop;
        });
      }
      // Simulate a late shift of the outside frame that persists after exit.
      if (i === 2)
        await page.evaluate(() => {
          setTimeout(() => {
            document.getElementById('display').style.transform = 'translateY(-60px)';
          }, 500);
        });
      await check(true);
      if (i === 2) await page.evaluate(() => document.exitFullscreen());
      else {
        await menu();
        await tap('全画面を終了');
      }
      await check(false);
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
test().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
