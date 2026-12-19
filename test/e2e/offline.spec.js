import { test, expect } from '@playwright/test';
import { open } from './helpers.js';

test('the app has a manifest and icons, and works offline after the first visit', async ({ page, context }) => {
  await open(page);
  const manifest = await page.evaluate(async () => {
    const href = document.querySelector('link[rel=manifest]').href;
    const m = await (await fetch(href)).json();
    const icon = await fetch(new URL(m.icons[0].src, href));
    return { name: m.name, display: m.display, icon: icon.status };
  });
  expect(manifest).toEqual({ name: 'Marsupeli', display: 'standalone', icon: 200 });
  const hasSw = await page.evaluate(() => 'serviceWorker' in navigator);
  test.skip(!hasSw, 'no service workers in this browser build');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); // now the service worker controls the page and caches the files
  await page.waitForFunction(() => window.__marsu?.ready);
  await context.setOffline(true);
  await page.reload();
  await page.waitForFunction(() => window.__marsu?.ready);
  await expect(page.getByText('Aloita seikkailu')).toBeVisible();
  await context.setOffline(false);
});
