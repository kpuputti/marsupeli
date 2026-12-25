import { test, expect } from '@playwright/test';
import { trackErrors, open, startFromIntro } from './helpers.js';

test('sound starts only after the first touch, plays without errors, and mute is saved', async ({ page }) => {
  const errors = trackErrors(page);
  await open(page);
  expect((await page.evaluate(() => __marsu.audio())).ctx).toBe(false);
  // first touch: a real tap on a menu button
  await page.getByText('Aloita seikkailu').click();
  const a = await page.evaluate(() => __marsu.audio());
  expect(a.ctx).toBe(true);
  // play a little of mission 1 with music and effects
  await page.locator('.mrow.now').click();
  await startFromIntro(page);
  await expect(page.locator('.hud .m-title')).toContainText('Heinävarkaus');
  expect((await page.evaluate(() => __marsu.audio())).wanted).toBe('olohuone');
  await page.evaluate(() => { __marsu.walkTo(60, 200); __marsu.input({ papana: true }); __marsu.step(2); __marsu.auto(); });
  await page.waitForTimeout(600);
  // mute from the pause menu, saved over a reload
  await page.locator('.pause').click();
  await page.getByText('Äänet: päällä').click();
  await expect(page.getByText('Äänet: pois')).toBeVisible();
  await page.reload();
  await page.waitForFunction(() => window.__marsu?.ready);
  const after = await page.evaluate(() => ({ save: __marsu.state().save.sound, audio: __marsu.audio() }));
  expect(after.save).toBe(false);
  expect(after.audio.enabled).toBe(false);
  // with sound off a tap doesn't start audio (the phone's own music keeps playing)
  await page.getByLabel('Asetukset').click();
  expect((await page.evaluate(() => __marsu.audio())).ctx).toBe(false);
  // turning it on in settings starts it
  await page.getByText('Äänet: pois').click();
  await expect(page.getByText('Äänet: päällä')).toBeVisible();
  expect((await page.evaluate(() => __marsu.audio())).ctx).toBe(true);
  expect(errors).toEqual([]);
});
