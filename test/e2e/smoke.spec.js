import { test, expect } from '@playwright/test';
import { trackErrors } from './helpers.js';


test('page loads without console errors', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('./?debug');
  await page.waitForFunction(() => window.__marsu?.ready);
  await expect(page.locator('#ui')).toContainText('PUIPULAT');
  expect(errors).toEqual([]);
});

test('touching the joystick moves the guinea pig', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('./?debug');
  await page.waitForFunction(() => window.__marsu?.ready);
  await page.evaluate(() => { __marsu.roam('olohuone', 'toto'); __marsu.walkTo(60, 190); __marsu.auto(); });
  const before = await page.evaluate(() => __marsu.state().world.pigs[0]);
  const joy = await page.locator('.joy').boundingBox();
  const cx = joy.x + joy.width / 2, cy = joy.y + joy.height / 2;
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx - 40, cy - 40, { steps: 4 });
  await page.waitForTimeout(700);
  await page.mouse.up();
  const after = await page.evaluate(() => __marsu.state().world.pigs[0]);
  expect(after.x).toBeLessThan(before.x - 5);
  expect(after.y).toBeLessThan(before.y - 5);
  expect(errors).toEqual([]);
});

test('turned sideways: the "turn the phone" message covers the game and play pauses', async ({ page }) => {
  await page.goto('./?debug');
  await page.waitForFunction(() => window.__marsu?.ready);
  await page.evaluate(() => { __marsu.start('jouluaamu'); __marsu.auto(); });
  await expect(page.locator('#rotate')).toBeHidden();
  await page.setViewportSize({ width: 667, height: 375 });
  await expect(page.locator('#rotate')).toBeVisible();
  await expect(page.locator('#rotate')).toContainText('Käännä puhelin pystyyn');
  await expect(page.locator('.dialog')).toContainText('TAUKO');
  await page.setViewportSize({ width: 375, height: 667 });
  await expect(page.locator('#rotate')).toBeHidden();
});
