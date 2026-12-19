import { test, expect } from '@playwright/test';
import { open } from './helpers.js';

test('the app has a manifest and icons, and works offline right after the first visit', async ({ page, context }) => {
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
  // the install step caches the whole game, so no second online visit is needed
  await page.evaluate(() => navigator.serviceWorker.ready);
  const cached = await page.evaluate(async () => {
    const urls = [];
    for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) urls.push(new URL(r.url).pathname);
    return urls;
  });
  expect(cached.some((u) => /assets\/index-.*\.js$/.test(u))).toBe(true);
  expect(cached.some((u) => /\.woff2$/.test(u))).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await page.waitForFunction(() => window.__marsu?.ready);
  await expect(page.getByText('Aloita seikkailu')).toBeVisible();
  // the lazily loaded bots chunk works offline too
  const bots = cached.find((u) => /assets\/bots-.*\.js$/.test(u));
  expect(await page.evaluate(async (u) => (await fetch(u)).ok, bots)).toBe(true);
  await context.setOffline(false);
});
