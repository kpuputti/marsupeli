import { test, expect } from '@playwright/test';
import { trackErrors, open } from './helpers.js';

// Bot routes through the debug hook. Each returns after the mission is won.
const ROUTES = {
  heinavarkaus: () => {
    const m = window.__marsu;
    m.walkTo(60, 222); m.walkTo(19, 182);
    m.input({ papana: true }); m.step(1);
    m.walkTo(18, 128); m.walkTo(92, 128); m.walkTo(97, 236);
  },
};

async function playMission(page, id, { hearts = 3, hat, room } = {}) {
  const errors = trackErrors(page);
  await page.evaluate((id) => { __marsu.setSeed(1); __marsu.start(id); }, id);
  await page.evaluate(`(${ROUTES[id].toString()})()`);
  await expect(page.locator('.reward-box')).toBeVisible();
  const st = await page.evaluate(() => __marsu.state());
  expect(st.reward.hearts).toBe(hearts);
  expect(st.save.hearts[id]).toBe(hearts);
  if (hat) expect(st.save.hats).toContain(hat);
  if (room) expect(st.save.rooms).toContain(room);
  await expect(page.locator('.rw-hearts .pop')).toHaveCount(hearts, { timeout: 5000 });
  await page.reload();
  await page.waitForFunction(() => window.__marsu?.ready);
  const after = await page.evaluate(() => __marsu.state().save);
  expect(after.hearts[id]).toBe(hearts);
  if (hat) expect(after.hats).toContain(hat);
  expect(errors).toEqual([]);
}

test('mission 1 bot playthrough: 3 hearts, pipo and the kitchen unlock', async ({ page }) => {
  await open(page);
  await playMission(page, 'heinavarkaus', { hearts: 3, hat: 'pipo', room: 'keittio' });
});

test('mission 1 can be started from the intro with a real tap, and the goal is not hidden by the buttons', async ({ page }) => {
  await open(page);
  await page.getByText('Aloita seikkailu').click();
  await page.locator('.mrow.now').click();
  await page.getByText('Aloita ▸').click();
  await expect(page.locator('.hud .m-title')).toContainText('Heinävarkaus');
  // the hay (goal) is visible above the controls when you walk near it
  await page.evaluate(() => { __marsu.walkTo(40, 150); });
  const pos = await page.evaluate(() => {
    const a = __marsu.app, R = a.renderer, cr = a.canvas.getBoundingClientRect();
    return { y: cr.top + (120 - R.cam.y) * R.scale, top: document.querySelector('.meters').getBoundingClientRect().bottom, bottom: document.querySelector('.act').getBoundingClientRect().top };
  });
  expect(pos.y).toBeGreaterThan(pos.top - 20);
  expect(pos.y).toBeLessThan(pos.bottom);
});
