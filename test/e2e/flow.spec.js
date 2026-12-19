import { test, expect } from '@playwright/test';
import { trackErrors, open } from './helpers.js';

test('select → missions → intro → play → reward, and progress survives a reload', async ({ page }) => {
  const errors = trackErrors(page);
  await open(page);
  await page.getByRole('button', { name: /Chico/ }).click();
  await page.getByText('Aloita seikkailu').click();
  await expect(page.locator('.mrow.now')).toContainText('Heinävarkaus');
  await expect(page.locator('.mrow.locked')).toHaveCount(7);
  await page.locator('.mrow.now').click();
  await expect(page.locator('.intro-box')).toContainText('Heinävarkaus');
  await expect(page.locator('.who-txt')).toContainText('Taco');
  // play and finish through the debug hook
  await page.evaluate(() => { __marsu.start('heinavarkaus'); __marsu.step(30); });
  await expect(page.locator('.hud .m-title')).toContainText('Heinävarkaus');
  await page.evaluate(() => __marsu.forceWin([true, true]));
  await expect(page.locator('.reward-box')).toBeVisible();
  await expect(page.locator('.rw-unlocks')).toContainText('Pakkaspipo');
  await expect(page.locator('.rw-unlocks')).toContainText('Keittiö');
  await page.reload();
  await page.waitForFunction(() => window.__marsu?.ready);
  const s = await page.evaluate(() => __marsu.state().save);
  expect(s.lastPig).toBe('chico');
  expect(s.hats).toContain('pipo');
  expect(s.rooms).toContain('keittio');
  await page.getByText('Aloita seikkailu').click();
  await expect(page.locator('.mrow.done')).toHaveCount(1);
  await expect(page.locator('.mrow.now')).toContainText('Kurkkuryöstö');
  expect(errors).toEqual([]);
});

test('pause, resume and quit', async ({ page }) => {
  await open(page);
  await page.evaluate(() => { __marsu.start('heinavarkaus'); __marsu.auto(); });
  await page.locator('.pause').click();
  await expect(page.locator('.dialog')).toContainText('TAUKO');
  await page.getByText('Jatka').click();
  await expect(page.locator('.dialog')).toHaveCount(0);
  await page.locator('.pause').click();
  await page.getByText('Lopeta tehtävä').click();
  await expect(page.locator('.mlist')).toBeVisible();
});

test('settings: sound toggle and start over asks twice', async ({ page }) => {
  await open(page);
  await page.evaluate(() => __marsu.setSave({ hearts: { heinavarkaus: 2 } }));
  await page.locator('[data-go=settings]').click();
  await page.getByText('Äänet: päällä').click();
  await expect(page.getByText('Äänet: pois')).toBeVisible();
  await page.getByText('Aloita alusta').click();
  await page.getByText('Haluatko varmasti').click();
  expect((await page.evaluate(() => __marsu.state().save)).hearts.heinavarkaus).toBe(2);
  await page.getByText('Ihan varmasti').click();
  await expect(page.getByText('Valitse marsu')).toBeVisible();
  expect((await page.evaluate(() => __marsu.state().save)).hearts).toEqual({});
  // the reset turns sound back on, for real
  expect((await page.evaluate(() => __marsu.audio())).enabled).toBe(true);
});

test('locking the phone on the lost screen keeps the lost screen', async ({ page }) => {
  await open(page);
  await page.evaluate(() => { __marsu.start('heinavarkaus'); __marsu.auto(); __marsu.app.world.lose('testi'); __marsu.app.onEvent({ type: 'lost' }); });
  await expect(page.locator('.dialog')).toContainText('VOI EI!');
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(page.locator('.dialog')).toContainText('VOI EI!');
  await page.getByText('Yritä uudelleen').click();
  await expect(page.locator('.dialog')).toHaveCount(0);
  expect(await page.evaluate(() => __marsu.app.world.status)).toBe('play');
});

test('the reward buttons wake up after a moment, so mashing the action button skips nothing', async ({ page }) => {
  await open(page);
  await page.evaluate(() => { __marsu.start('heinavarkaus'); __marsu.forceWin([true, true]); });
  await expect(page.locator('.reward-box')).toBeVisible();
  await expect(page.locator('.row-btns')).toHaveClass(/waking/);
  await expect(page.locator('.row-btns')).not.toHaveClass(/waking/, { timeout: 3000 });
  // forceWin keeps the real "next" mission
  await page.locator('[data-next]').click();
  await expect(page.locator('.m-title')).toContainText('Kurkkuryöstö');
});
