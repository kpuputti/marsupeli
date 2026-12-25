import { test, expect } from '@playwright/test';
import { trackErrors, open } from './helpers.js';

// A real save from a kid who finished chapter 1 with all 24 hearts (v1).
const CH1_DONE = {
  version: 1,
  hearts: { heinavarkaus: 3, kurkkuryosto: 3, kultainenporkkana: 3, sohvanalla: 3, ovikello: 3, leikkitunti: 3, voikukkajahti: 3, kotiin: 3 },
  hats: ['fedora', 'pipo', 'kokki', 'merirosvo', 'lippis', 'synttari', 'seppele', 'kruunu', 'tonttu', 'kulta'],
  wearing: { toto: 'kulta', chico: 'kruunu', taco: 'tonttu' },
  rooms: ['olohuone', 'keittio', 'lastenhuone', 'sohvanalus', 'eteinen', 'makuuhuone', 'piha', 'talo', 'sauna'],
  lastPig: 'taco', sound: true, seen: { a2hsClosed: true },
};

async function loadRawSave(page, raw) {
  await page.goto('./?debug');
  await page.waitForFunction(() => window.__marsu?.ready);
  await page.evaluate((r) => localStorage.setItem('marsupeli-save', JSON.stringify(r)), raw);
  await page.reload();
  await page.waitForFunction(() => window.__marsu?.ready);
}

test('fresh save: every new screen opens, chapter 2 is locked', async ({ page }) => {
  const errors = trackErrors(page);
  await open(page);
  // HAHMOT from the main menu: only the guinea pigs are met
  await page.getByRole('button', { name: 'Hahmot' }).click();
  await expect(page.locator('.sel-title')).toContainText('3 / 9 tavattu');
  await expect(page.locator('.chc.locked')).toHaveCount(6);
  await page.locator('.chc[data-char=simo]').click({ force: true });
  await expect(page.locator('.toast')).toContainText('tehtävässä 10');
  await page.locator('.chc[data-char=chico]').click();
  await expect(page.locator('.chd .hatname')).toContainText('Chico');
  await page.locator('.chnav [data-id]').last().click();
  await expect(page.locator('.chd .hatname')).toContainText('Taco');
  await page.locator('.chnav [data-id]').last().click();
  await expect(page.locator('.chd .hatname')).toContainText('Toto');
  await page.locator('.chd [data-go=chars]').first().click();
  await page.locator('.chars [data-go=select]').first().click();
  // missions: chapter 1 tab, chapter 2 locked
  await page.getByText('Aloita seikkailu').click();
  await expect(page.locator('.chapter-tabs .tab.on')).toContainText('Luku 1');
  await expect(page.locator('.mrow')).toHaveCount(8);
  await page.locator('[data-ch="2"]').click();
  await expect(page.locator('.ch-note')).toBeVisible();
  await expect(page.locator('.mrow.locked')).toHaveCount(8);
  await expect(page.locator('.mrow.now')).toHaveCount(0);
  // wardrobe: 19 hat slots, the secret one hidden
  await page.evaluate(() => __marsu.goto('wardrobe'));
  await expect(page.locator('.hs')).toHaveCount(19);
  await expect(page.locator('.hs.locked')).toHaveCount(18);
  // map v2: only the living room open
  await page.evaluate(() => __marsu.goto('map'));
  await expect(page.locator('.map-room')).toHaveCount(17);
  await expect(page.locator('.map-room.open')).toHaveCount(1);
  await page.locator('.map-room[data-room=kellari]').click({ force: true });
  await expect(page.locator('.toast')).toContainText('tehtävästä 14');
  // the first mission introduces Tikva and Pulla
  await page.evaluate(() => __marsu.goto('intro', { i: 0 }));
  await page.getByText('Aloita ▸').click();
  await expect(page.locator('.friend')).toContainText('Tikva');
  await page.locator('.friend [data-ok]').click();
  await expect(page.locator('.friend')).toContainText('Pulla');
  await page.locator('.friend [data-ok]').click();
  await expect(page.locator('.hud .m-title')).toContainText('Heinävarkaus');
  expect((await page.evaluate(() => __marsu.state().save.met)).sort()).toEqual(['pulla', 'tikva']);
  // no card the second time
  await page.evaluate(() => __marsu.goto('intro', { i: 0 }));
  await page.getByText('Aloita ▸').click();
  await expect(page.locator('.hud .m-title')).toContainText('Heinävarkaus');
  expect(errors).toEqual([]);
});

test('chapter-1-complete save: everything kept, chapter 2 open, no pop-ups for old friends', async ({ page }) => {
  const errors = trackErrors(page);
  await loadRawSave(page, CH1_DONE);
  const s = await page.evaluate(() => __marsu.state().save);
  expect(s.version).toBe(2);
  expect(s.hearts).toEqual(CH1_DONE.hearts);
  expect(s.wearing).toEqual(CH1_DONE.wearing);
  for (const h of CH1_DONE.hats) expect(s.hats).toContain(h);
  expect(s.rooms).toContain('lasikuisti');
  // the main menu still shows the worn hats, and the hearts count to 48 now
  await page.getByText('Aloita seikkailu').click();
  await expect(page.locator('.total')).toContainText('24/48');
  // opens on chapter 2, mission 9 is next
  await expect(page.locator('.chapter-tabs .tab.on')).toContainText('Luku 2');
  await expect(page.locator('.mrow.now')).toContainText('Kuka koputtaa?');
  await page.locator('[data-ch="1"]').click();
  await expect(page.locator('.mrow.done')).toHaveCount(8);
  // replaying mission 1 starts right away (Tikva and Pulla are old friends)
  await page.locator('.mrow.done').first().click();
  await page.getByText('Aloita ▸').click();
  await expect(page.locator('.hud .m-title')).toContainText('Heinävarkaus');
  await page.evaluate(() => __marsu.goto('chars'));
  await expect(page.locator('.sel-title')).toContainText('7 / 9 tavattu');
  await page.evaluate(() => __marsu.goto('map'));
  await expect(page.locator('.map-room.open')).toHaveCount(10);
  await expect(page.locator('.map-head')).toContainText('LUKU 2');
  await page.evaluate(() => __marsu.goto('wardrobe'));
  await expect(page.locator('.hs.locked')).toHaveCount(9);
  // and the save is the same after a reload
  await page.reload();
  await page.waitForFunction(() => window.__marsu?.ready);
  expect(await page.evaluate(() => __marsu.state().save)).toEqual(s);
  expect(errors).toEqual([]);
});

test('broken and hand-edited saves do not crash any screen', async ({ page }) => {
  const errors = trackErrors(page);
  for (const raw of [{ hearts: null, met: 'x', papanat: [] }, { hearts: { kotiin: 9 }, rooms: ['avaruus'], hats: ['sombrero'], wearing: { toto: 'sombrero' } }, 'roska']) {
    await loadRawSave(page, raw);
    for (const scr of ['select', 'missions', 'map', 'chars', 'wardrobe', 'settings']) {
      await page.evaluate((x) => __marsu.goto(x), scr);
      await expect(page.locator('#ui .screen')).toBeVisible();
    }
  }
  expect(errors).toEqual([]);
});

test('missions 9 to 15 through the menus: new friends, hats and rooms', async ({ page }) => {
  test.setTimeout(150000);
  const errors = trackErrors(page);
  await loadRawSave(page, CH1_DONE);
  await page.getByText('Aloita seikkailu').click();
  const steps = [
    { id: 'koputus', friend: 'Toopertti', hat: 'tintti', room: 'tyohuone' },
    { id: 'nuuskija', friend: 'Simo', hat: 'etsiva', room: 'kylpyhuone' },
    { id: 'liukas', hat: 'suihku', room: 'ullakko' },
    { id: 'aarre', pig: 'Chico', hat: 'otsalamppu', room: 'etupiha' },
    { id: 'lumiukko', hat: 'karvalakki', room: 'autotalli' },
    { id: 'sokkelo', hat: 'kypara', room: 'kellari' },
    { id: 'porkkanat', hat: 'porkkana', room: 'joulutalo' },
  ];
  for (const [i, s] of steps.entries()) {
    if (i === 0) await page.locator('.mrow.now').click();
    else await page.locator('[data-next]').click();
    if (s.pig) await page.locator('.intro [data-pig]', { hasText: s.pig }).click();
    await page.getByText('Aloita ▸').click();
    if (s.friend) {
      await expect(page.locator('.friend')).toContainText(s.friend);
      await page.locator('.friend [data-ok]').click();
    }
    await expect(page.locator('.hud')).toBeVisible();
    expect(await page.evaluate(() => __marsu.app.world.mission.id)).toBe(s.id);
    if (s.pig) expect(await page.evaluate(() => __marsu.app.world.pig.name)).toBe(s.pig.toLowerCase());
    await page.evaluate((id) => { __marsu.setSeed(1); __marsu.bot(id); }, s.id);
    await expect(page.locator('.reward-box')).toBeVisible();
    const st = await page.evaluate(() => __marsu.state());
    expect(st.reward.hearts, s.id).toBe(3);
    expect(st.save.hats).toContain(s.hat);
    expect(st.save.rooms).toContain(s.room);
  }
  const save = await page.evaluate(() => __marsu.state().save);
  expect(save.met).toContain('toopertti');
  expect(save.met).toContain('simo');
  await page.evaluate(() => __marsu.goto('chars'));
  await expect(page.locator('.sel-title')).toContainText('9 / 9 tavattu');
  // the new rooms can be roamed from the map
  for (const room of ['kylpyhuone', 'ullakko', 'etupiha', 'autotalli', 'kellari']) {
    await page.evaluate(() => __marsu.goto('map'));
    await page.locator(`.map-room[data-room=${room}]`).click();
    await expect(page.locator('.hud')).toBeVisible();
    expect(await page.evaluate(() => __marsu.app.world.room.id)).toBe(room);
    await page.evaluate(() => __marsu.step(300));
  }
  expect(errors).toEqual([]);
});

test('the finale: Christmas morning with all three, and losing at 0:00', async ({ page }) => {
  test.setTimeout(90000);
  const errors = trackErrors(page);
  const hearts = { ...CH1_DONE.hearts, koputus: 3, nuuskija: 3, liukas: 3, aarre: 3, lumiukko: 3, sokkelo: 3, porkkanat: 3 };
  await loadRawSave(page, { ...CH1_DONE, version: 2, hearts, met: ['tikva', 'pulla', 'taika', 'pilli', 'toopertti', 'simo'] });
  await page.getByText('Aloita seikkailu').click();
  await expect(page.locator('.mrow.now')).toContainText('Jouluaamu');
  await page.locator('.mrow.now').click();
  await page.getByText('Aloita ▸').click();
  await expect(page.locator('.hud')).toBeVisible();
  const w0 = await page.evaluate(() => ({ room: __marsu.app.world.room.id, pigs: __marsu.app.world.pigs.map((p) => p.name) }));
  expect(w0.room).toBe('joulutalo');
  expect(w0.pigs.sort()).toEqual(['chico', 'taco', 'toto']);
  // losing: the kids wake up at 0:00, and the retry screen starts it again
  await page.evaluate(() => __marsu.wait(180 * 60 + 30));
  expect(await page.evaluate(() => __marsu.app.world.status)).toBe('lost');
  await page.evaluate(() => { __marsu.auto(); __marsu.app.onEvent({ type: 'lost' }); });
  await expect(page.locator('.dialog')).toContainText('Lapset heräsivät');
  await page.locator('[data-a=retry]').click();
  await expect(page.locator('.dialog')).toHaveCount(0);
  expect(await page.evaluate(() => __marsu.app.world.status)).toBe('play');
  // winning
  await page.evaluate(() => { __marsu.setSeed(1); __marsu.app.retry(); });
  await page.evaluate(() => __marsu.bot('jouluaamu'));
  await expect(page.locator('.reward-box')).toBeVisible();
  await expect(page.locator('.reward-top')).toContainText('Hyvää joulua');
  const st = await page.evaluate(() => __marsu.state());
  expect(st.reward.hearts).toBe(3);
  expect(st.save.hats).toContain('poro');
  expect(errors).toEqual([]);
});

test('papana fun: the counter, the room record on the map and the secret crown', async ({ page }) => {
  const errors = trackErrors(page);
  await loadRawSave(page, { ...CH1_DONE, version: 2, papanat: { total: 997, rooms: { olohuone: 2 } } });
  await page.evaluate(() => __marsu.goto('map'));
  await expect(page.locator('.map-room[data-room=olohuone] .mr-pap')).toHaveText('2');
  await page.locator('.map-room[data-room=olohuone]').click();
  await expect(page.locator('.hud')).toBeVisible();
  expect(await page.evaluate(() => __marsu.app.world.pig.name)).toBe('taco');
  await expect(page.locator('.hud .meter')).toContainText('PAPANAT');
  await expect(page.locator('.hud .meter')).toContainText('ennätys 2');
  for (let i = 0; i < 3; i++) await page.evaluate(() => { __marsu.input({ papana: true }); __marsu.step(20); });
  await expect(page.locator('.hud .meter .m-text')).toHaveText('3');
  await expect(page.locator('.hud .meter')).toContainText('ennätys 3');
  await expect(page.locator('.toast')).toContainText('Papanakruunu');
  const s = await page.evaluate(() => __marsu.save());
  expect(s.papanat.total).toBe(1000);
  expect(s.papanat.rooms.olohuone).toBe(3);
  expect(s.hats).toContain('papanakruunu');
  await page.evaluate(() => __marsu.goto('map'));
  await expect(page.locator('.map-room[data-room=olohuone] .mr-pap')).toHaveText('3');
  await page.evaluate(() => __marsu.goto('chars'));
  await page.locator('.chc[data-char=taco]').click();
  await expect(page.locator('.chd')).toContainText('1000 papanaa');
  await page.evaluate(() => __marsu.goto('wardrobe'));
  await expect(page.locator('.hs')).toHaveCount(20);
  // the back garden is snowy in free roaming now
  await page.evaluate(() => __marsu.roam('piha'));
  expect(await page.evaluate(() => __marsu.app.world.room.winter)).toBe(true);
  expect(errors).toEqual([]);
});

test('mid-mission in chapter 2: pause, background, resume and reload keep everything', async ({ page }) => {
  const errors = trackErrors(page);
  await loadRawSave(page, CH1_DONE);
  await page.evaluate(() => { __marsu.setSeed(2); __marsu.start('lumiukko'); __marsu.auto(); });
  await expect(page.locator('.hud')).toBeVisible();
  await page.waitForTimeout(600);
  const t0 = await page.evaluate(() => __marsu.app.world.t);
  expect(t0).toBeGreaterThan(0.2);
  // backgrounding pauses, and time stands still while paused
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(page.locator('.dialog')).toContainText('TAUKO');
  const t1 = await page.evaluate(() => __marsu.app.world.t);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => __marsu.app.world.t)).toBe(t1);
  await page.getByText('Jatka').click();
  await expect(page.locator('.dialog')).toHaveCount(0);
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => __marsu.app.world.t)).toBeGreaterThan(t1);
  // a reload mid-mission goes back to the menus with the save intact
  const before = await page.evaluate(() => __marsu.state().save);
  await page.reload();
  await page.waitForFunction(() => window.__marsu?.ready);
  expect(await page.evaluate(() => __marsu.state().save)).toEqual(before);
  await expect(page.locator('#ui .screen')).toBeVisible();
  expect(errors).toEqual([]);
});
