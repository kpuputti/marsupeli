import { test, expect } from '@playwright/test';
import { trackErrors, open, startFromIntro } from './helpers.js';

// Bot routes through the debug hook. Each returns after the mission is won.
const ROUTES = {
  heinavarkaus: () => {
    const m = window.__marsu;
    m.walkTo(60, 222); m.walkTo(19, 182);
    m.input({ papana: true }); m.step(1);
    m.walkTo(18, 128); m.walkTo(92, 128); m.walkTo(97, 236);
  },
  kurkkuryosto: () => {
    const m = window.__marsu;
    for (let i = 0; i < 3; i++) {
      m.walkTo(19, 172, { avoid: 'snacks' });
      m.input({ y: -1 }); m.step(1);
      m.input({ power: true }); m.step(240);
      m.walkTo(18, 139, { avoid: 'snacks' });
      m.walkTo(99, 231, { avoid: 'snacks' });
      if (i < 2) m.wait(200);
    }
  },
  kultainenporkkana: () => {
    const m = window.__marsu;
    const opts = { avoid: 'pets', power: "w.pets[0].state === 'chase' && Math.hypot(w.pets[0].x - w.pig.x, w.pets[0].y - w.pig.y) < 22" };
    m.walkTo(60, 166, opts);
    m.walkTo(20, 252, opts);
  },
  sohvanalla: () => {
    const m = window.__marsu, w = m.app.world;
    const opts = { power: "w.pets[0].state === 'in' && w.pets[0].depth > 12 && w.pig.powerCd <= 0" };
    while (w.ms.found.length < 2) {
      const left = w.items.filter((i) => i.bunny && !i.taken).sort((a, b) => Math.hypot(a.x - w.pig.x, a.y - w.pig.y) - Math.hypot(b.x - w.pig.x, b.y - w.pig.y));
      if (!left.length) break;
      m.walkTo(left[0].x, left[0].y, opts);
    }
    m.walkTo(12, 168, opts);
  },
  ovikello: () => {
    const m = window.__marsu, w = m.app.world;
    for (const [x, y] of [[104, 228], [24, 160], [102, 128]]) {
      m.walkTo(x, y, { sneak: 0.55 });
      m.input({ power: true }); m.step(1);
      const r = w.ms.round;
      while (w.status === 'play' && w.ms.round === r) m.wait(30);
    }
  },
  leikkitunti: () => window.__marsu.bot('leikkitunti'),
  voikukkajahti: () => window.__marsu.bot('voikukkajahti'),
  kotiin: () => window.__marsu.bot('kotiin'),
};
// chapter 2 has a bot per mission
const CH2 = ['koputus', 'nuuskija', 'liukas', 'aarre', 'lumiukko', 'sokkelo', 'porkkanat', 'jouluaamu'];

async function playMission(page, id, { hearts = 3, hat, room, pig } = {}) {
  const errors = trackErrors(page);
  await page.evaluate(([id, pig]) => { __marsu.setSeed(1); __marsu.start(id, pig); }, [id, pig]);
  await page.evaluate(`(${ROUTES[id].toString()})()`); // may return a promise; evaluate waits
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
  await startFromIntro(page);
  await expect(page.locator('.hud .m-title')).toContainText('Heinävarkaus');
  // the hay (goal) is visible above the controls when you walk near it
  await page.evaluate(() => { __marsu.walkTo(40, 150); });
  const pos = await page.evaluate(() => {
    const a = __marsu.app, R = a.renderer, cr = a.canvas.getBoundingClientRect();
    return { y: cr.top + (120 - R.cam.y) * R.scale, top: document.querySelector('.hud-row').getBoundingClientRect().bottom, bottom: document.querySelector('.act').getBoundingClientRect().top };
  });
  expect(pos.y).toBeGreaterThan(pos.top - 20);
  expect(pos.y).toBeLessThan(pos.bottom);
});

test('mission 2 bot playthrough: 3 hearts, kokki and the kids room unlock', async ({ page }) => {
  await open(page);
  await page.evaluate(() => __marsu.setSave({ hearts: { heinavarkaus: 3 }, hats: ['fedora', 'pipo'], rooms: ['olohuone', 'keittio'] }));
  await playMission(page, 'kurkkuryosto', { hearts: 3, hat: 'kokki', room: 'lastenhuone' });
});

test('mission 3 bot playthrough: 3 hearts and the pirate hat', async ({ page }) => {
  await open(page);
  await page.evaluate(() => __marsu.setSave({ hearts: { heinavarkaus: 3, kurkkuryosto: 3 }, hats: ['fedora', 'pipo', 'kokki'], rooms: ['olohuone', 'keittio', 'lastenhuone'] }));
  await playMission(page, 'kultainenporkkana', { hearts: 3, hat: 'merirosvo', room: 'sohvanalus' });
});

test('mission 4 bot playthrough: 3 hearts and the cap', async ({ page }) => {
  await open(page);
  await page.evaluate(() => __marsu.setSave({ hearts: { heinavarkaus: 3, kurkkuryosto: 3, kultainenporkkana: 2 } }));
  await playMission(page, 'sohvanalla', { hearts: 3, hat: 'lippis', room: 'eteinen' });
});

test('mission 5 bot playthrough: sneaking and hiding gives 3 hearts and the party hat', async ({ page }) => {
  await open(page);
  await page.evaluate(() => __marsu.setSave({ hearts: { heinavarkaus: 3, kurkkuryosto: 3, kultainenporkkana: 2, sohvanalla: 1 } }));
  await playMission(page, 'ovikello', { hearts: 3, hat: 'synttari', room: 'makuuhuone' });
});

test('mission 6 bot playthrough: Pilli plays and naps, the wreath hat unlocks', async ({ page }) => {
  await open(page);
  await page.evaluate(() => __marsu.setSave({ hearts: { heinavarkaus: 3, kurkkuryosto: 3, kultainenporkkana: 2, sohvanalla: 1, ovikello: 2 }, lastPig: 'taco' }));
  await playMission(page, 'leikkitunti', { hearts: 3, hat: 'seppele', room: 'piha', pig: 'taco' });
});

test('mission 7 bot playthrough: 5 dandelions home, the crown and the whole house unlock', async ({ page }) => {
  await open(page);
  await page.evaluate(() => __marsu.setSave({ hearts: { heinavarkaus: 3, kurkkuryosto: 3, kultainenporkkana: 2, sohvanalla: 1, ovikello: 2, leikkitunti: 1 } }));
  await playMission(page, 'voikukkajahti', { hearts: 3, hat: 'kruunu', room: 'talo' });
});

test('mission 8 finale bot playthrough: all three home, the tonttu hat and the sauna unlock', async ({ page }) => {
  await open(page);
  await page.evaluate(() => __marsu.setSave({ hearts: { heinavarkaus: 3, kurkkuryosto: 3, kultainenporkkana: 2, sohvanalla: 1, ovikello: 2, leikkitunti: 1, voikukkajahti: 3 } }));
  await playMission(page, 'kotiin', { hearts: 2, hat: 'tonttu', room: 'sauna' });
  await expect(page.locator('.swap')).toHaveCount(0);
});

test('all 16 missions in order from a fresh save, through the menus', async ({ page }) => {
  test.setTimeout(240000);
  const errors = trackErrors(page);
  await open(page);
  await page.getByText('Aloita seikkailu').click();
  await page.locator('.mrow.now').click();
  const ids = (await page.evaluate(() => __marsu.missions())).filter((id) => ROUTES[id] || CH2.includes(id));
  expect(ids.length).toBe(16);
  for (const [i, id] of ids.entries()) {
    await startFromIntro(page);
    await expect(page.locator('.hud')).toBeVisible();
    expect(await page.evaluate(() => __marsu.app.world.mission.id)).toBe(id);
    await page.evaluate(() => __marsu.setSeed(1));
    if (ROUTES[id]) await page.evaluate(`(${ROUTES[id].toString()})()`);
    else await page.evaluate((x) => __marsu.bot(x), id);
    await expect(page.locator('.reward-box')).toBeVisible();
    const st = await page.evaluate(() => __marsu.state());
    if (id === 'kotiin') {
      // halfway: chapter 1 done
      const s1 = st.save;
      expect(Object.keys(s1.hearts).length).toBe(8);
      expect(s1.rooms.length).toBe(10);
      expect(s1.met.length).toBe(4);
    }
    // the bot gets caught once by Pilli with Toto, and in the finale
    expect(st.reward.hearts, id).toBeGreaterThanOrEqual(['kotiin', 'leikkitunti'].includes(id) ? 2 : 3);
    if (i < ids.length - 1) await page.locator('[data-next]').click();
  }
  const save = await page.evaluate(() => __marsu.state().save);
  expect(Object.keys(save.hearts).length).toBe(16);
  expect(save.rooms.length).toBe(17);
  expect(save.met.length).toBe(6);
  expect(save.hats).toContain('poro');
  await page.evaluate(() => __marsu.goto('map'));
  await expect(page.locator('.map-room.open')).toHaveCount(17);
  expect(errors).toEqual([]);
});
