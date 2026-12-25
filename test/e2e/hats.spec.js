import { test, expect } from '@playwright/test';
import { trackErrors, open, startFromIntro } from './helpers.js';

test('a hat picked in the wardrobe is saved and worn in play', async ({ page }) => {
  const errors = trackErrors(page);
  await open(page);
  await page.evaluate(() => __marsu.setSave({ hats: ['fedora', 'pipo'] }));
  await page.evaluate(() => __marsu.goto('select'));
  await page.getByText('Hattukaappi').click();
  await page.locator('.tab[data-pig=taco]').click();
  await page.locator('.hs[data-hat=pipo]').click();
  await expect(page.locator('.hatname b')).toHaveText('Pakkaspipo');
  // locked hats can't be worn
  await page.locator('.hs[data-hat=kruunu]').click({ force: true });
  await expect(page.locator('.hatname b')).toHaveText('Pakkaspipo');
  await page.getByText('Valmis ▸').click();
  await page.reload();
  await page.waitForFunction(() => window.__marsu?.ready);
  expect(await page.evaluate(() => __marsu.state().save.wearing.taco)).toBe('pipo');
  // mission 1 is Taco's: he wears the pipo in play
  await page.evaluate(() => __marsu.goto('select'));
  await page.getByText('Aloita seikkailu').click();
  await page.locator('.mrow.now').click();
  await startFromIntro(page);
  await expect(page.locator('.hud .m-title')).toContainText('Heinävarkaus');
  expect(await page.evaluate(() => __marsu.state().world.pigs[0].hat)).toBe('pipo');
  // tapping the worn hat again takes it off
  await page.evaluate(() => __marsu.goto('wardrobe', { pig: 'taco' }));
  await page.locator('.hs[data-hat=pipo]').click();
  expect(await page.evaluate(() => __marsu.state().save.wearing.taco)).toBe(null);
  expect(errors).toEqual([]);
});

test('the house map shows unlocked rooms, roams them, and the unlocks survive a reload', async ({ page }) => {
  const errors = trackErrors(page);
  await open(page);
  await page.evaluate(() => __marsu.setSave({ hearts: { heinavarkaus: 2 }, rooms: ['olohuone', 'keittio'] }));
  await page.reload();
  await page.waitForFunction(() => window.__marsu?.ready);
  await page.evaluate(() => __marsu.goto('select'));
  await page.locator('[data-go=map]').click();
  await expect(page.locator('.map-room.open')).toHaveCount(2);
  await expect(page.locator('.map-head .m-title')).toHaveText('2 / 17 aluetta auki');
  // a locked room says which mission opens it
  await page.locator('.map-room[data-room=sauna]').click();
  await expect(page.locator('.toast')).toContainText('tehtävästä 8');
  // an open room starts free roaming with all three pigs
  await page.locator('.map-room[data-room=keittio]').click();
  await expect(page.locator('.hud .m-kicker')).toContainText('VAPAA KULJESKELU');
  const st = await page.evaluate(() => ({ room: __marsu.app.world.room.id, pigs: __marsu.state().world.pigs.length }));
  expect(st).toEqual({ room: 'keittio', pigs: 3 });
  await page.locator('.swap').click();
  await expect.poll(() => page.evaluate(() => __marsu.state().world.active)).toBe(1);
  await page.locator('.pause').click();
  await page.getByText('Lopeta kuljeskelu').click();
  await expect(page.locator('.map-wrap')).toBeVisible();
  expect(errors).toEqual([]);
});

test('all 24 hearts unlock the golden hat', async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    const ids = __marsu.missions();
    __marsu.setSave({ hearts: Object.fromEntries(ids.slice(0, 7).map((id) => [id, 3])), rooms: ['olohuone', 'keittio', 'lastenhuone', 'sohvanalus', 'eteinen', 'makuuhuone', 'piha', 'talo'] });
    __marsu.start('kotiin');
    __marsu.forceWin([true, true]);
  });
  await expect(page.locator('.reward-box')).toBeVisible();
  const save = await page.evaluate(() => __marsu.state().save);
  expect(save.hats).toContain('kulta');
  await expect(page.locator('.rw-unlocks')).toContainText('Kultainen kunniahattu');
});
