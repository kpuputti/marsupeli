import { test, expect } from '@playwright/test';

test('page loads without console errors', async ({ page }) => {
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./?debug');
  await expect(page.locator('#ui')).toContainText('MARSUPELI');
  await page.waitForFunction(() => window.__marsu?.ready);
  expect(errors).toEqual([]);
});
