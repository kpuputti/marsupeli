import { test, expect } from '@playwright/test';
import { open, trackErrors } from './helpers.js';

// Mobile Safari ignores `user-scalable=no` in the viewport meta (home screen
// apps don't), so a pinch with two thumbs could zoom the game in, and the
// game's own touch-action rules then made it impossible to pinch back out.
// Playwright can't do a real two-finger pinch, so these tests check the two
// things that stop it: no spot on screen lets the browser pinch-zoom, and the
// page cancels Safari's pinch (gesture*) and multi-finger touchmove events.

// Can a finger at (x, y) start a pinch-zoom? Per the touch-action spec it can
// only if every element from the touched one up to the root allows zooming.
function pinchSpots() {
  const zooms = (el) => {
    const t = getComputedStyle(el).touchAction;
    return t === 'auto' || t === 'manipulation' || t.includes('pinch-zoom');
  };
  const bad = [];
  for (let y = 2; y < innerHeight; y += 15) {
    for (let x = 1; x < innerWidth; x += 6) {
      const hit = document.elementFromPoint(x, y);
      if (!hit) continue;
      let all = true;
      for (let el = hit; el; el = el.parentElement) if (!zooms(el)) { all = false; break; }
      if (all) bad.push(`${x},${y} ${hit.tagName.toLowerCase()}${hit.id ? `#${hit.id}` : ''}.${[...hit.classList].join('.')}`);
    }
  }
  return bad;
}

async function expectNoPinchSpots(page) {
  const bad = await page.evaluate(pinchSpots);
  expect(bad.slice(0, 10), `${bad.length} spots allow pinch-zoom`).toEqual([]);
}

// Playwright's "iPhone SE" is the 320 px first generation; the kids' phones are 375 px
for (const viewport of [null, { width: 375, height: 667 }]) {
  test.describe(viewport ? `${viewport.width}x${viewport.height}` : 'default viewport', () => {
    if (viewport) test.use({ viewport });

    test('no spot on any screen lets the browser pinch-zoom', async ({ page }) => {
      const errors = trackErrors(page);
      await open(page);
      for (const screen of ['select', 'missions', 'map', 'wardrobe', 'settings']) {
        await page.evaluate((s) => __marsu.goto(s), screen);
        await expectNoPinchSpots(page);
      }
      await page.evaluate(() => { __marsu.roam('olohuone', 'toto'); });
      await expectNoPinchSpots(page);
      await page.locator('.hud .pause').click();
      await expectNoPinchSpots(page);
      expect(errors).toEqual([]);
    });
  });
}

test('pinch gestures and multi-finger moves are cancelled', async ({ page }) => {
  await open(page);
  await page.evaluate(() => { __marsu.roam('olohuone', 'toto'); });
  const res = await page.evaluate(() => {
    const fire = (type, touches) => {
      const e = new Event(type, { bubbles: true, cancelable: true });
      if (touches) Object.defineProperty(e, 'touches', { value: { length: touches } });
      document.getElementById('screen').dispatchEvent(e);
      return e.defaultPrevented;
    };
    return {
      gesturestart: fire('gesturestart'),
      gesturechange: fire('gesturechange'),
      twoFingerMove: fire('touchmove', 2),
      oneFingerMove: fire('touchmove', 1),
    };
  });
  expect(res).toEqual({ gesturestart: true, gesturechange: true, twoFingerMove: true, oneFingerMove: false });
});

test('once zoomed in anyway, pinching back out is allowed', async ({ page }) => {
  await open(page);
  await page.evaluate(() => { __marsu.roam('olohuone', 'toto'); });
  // Playwright can't zoom the page, so fake the zoom level the guard reads
  const res = await page.evaluate(() => {
    Object.defineProperty(visualViewport, 'scale', { configurable: true, get: () => 2 });
    visualViewport.dispatchEvent(new Event('resize'));
    const e = new Event('gesturestart', { bubbles: true, cancelable: true });
    document.getElementById('screen').dispatchEvent(e);
    return { prevented: e.defaultPrevented, touchAction: getComputedStyle(document.getElementById('screen')).touchAction };
  });
  expect(res.prevented).toBe(false);
  expect(res.touchAction).toBe('manipulation'); // pan + pinch-zoom
});
