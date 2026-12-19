import { test, expect } from '@playwright/test';

export function trackErrors(page) {
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

test('page loads without console errors', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('./?debug');
  await page.waitForFunction(() => window.__marsu?.ready);
  await expect(page.locator('#ui')).toContainText('MARSUPELI');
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
