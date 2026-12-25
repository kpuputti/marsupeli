// Mission 8 · Kotiin ennen lapsia (finale, all three). The kids are coming
// home: get Toto, Chico and Taco into the cage before the time runs out.
// VAIHDA switches pigs. Tikva helps: when she sees a guinea pig she herds it
// to the cage. Pulla naps in the middle gap of the shelves (Chico's POMOTA
// moves her), Pilli wants to play downstairs and Taika suns herself by Toto.
const TIME = 120;

export default {
  id: 'kotiin',
  powerTip: {
    toto: 'säikäyttää Pillin ja Taikan.',
    chico: 'siirtää Pullan hyllyjen välistä ja ajaa Taikan pois.',
    taco: 'Pilli ei näe sinua piilossa.',
  },
  bonuses: [
    { id: 'fast', fi: 'Kaikki kotona, kun kello näyttää vielä yli 0:45', check: (w) => w.t < 75 },
    { id: 'clean', fi: 'Kukaan ei kastu eikä jää kiinni', check: (w) => w.stats.licked === 0 && w.stats.caught === 0 },
  ],

  setup(w) {
    const r = w.room;
    w.addPet('tikva', 60, 150, { route: [[60, 140], [44, 176], [86, 178], [70, 128]], sight: 46, helper: true });
    w.addPet('pulla', r.gaps.middle[0], r.gaps.middle[1] + 4, { spots: [[30, 226]], solid: true, box: [22, 7] });
    const yarn = w.addItem('yarn', 50, 262, { rolling: false, vx: 0, vy: 0 });
    w.addPet('pilli', 40, 250, { home: [40, 250], range: 34, speed: 26, swatEvery: 5, yarn: yarn.id });
    w.addPet('taika', 100, 330, { home: [100, 330], wakeR: 26 });
    w.active = w.pigs.findIndex((p) => p.name === 'chico');
    w.ms = { homeOrder: [], swapT: 0, tips: 0, hintT: 6, warned: false };
    w.hint = 'Kaikki kolme häkkiin ennen kuin lapset tulevat! Vaihda marsua VAIHDA-napista.';
  },

  update(w, dt) {
    const ms = w.ms;
    if (ms.hintT > 0) { ms.hintT -= dt; if (ms.hintT <= 0) w.hint = null; }
    const tip = (n, text, secs = 4) => { if (ms.tips < n) { ms.tips = n; w.hint = text; ms.hintT = secs; } };
    const slots = w.room.cageSlots;

    for (const pig of w.pigs) {
      if (pig.home) {
        // stay put in the cage
        const [sx, sy] = slots[ms.homeOrder.indexOf(pig.name)];
        pig.x = sx; pig.y = sy; pig.herd = null; pig.hidden = null;
        continue;
      }
      if (w.inZone(pig, 'cage')) {
        pig.home = true;
        pig.carry = null;
        ms.homeOrder.push(pig.name);
        w.sfx('sydan');
        w.sparkle(pig.x, pig.y - 10); w.sparkle(pig.x, pig.y - 10, '#ff8fb1');
        w.say(pig.x + 6, pig.y - 24, `kotona! ${ms.homeOrder.length}/3`, '#ffe14d', 12, 1.4);
        if (ms.homeOrder.length >= 3) { w.win(); return; }
        if (pig === w.pig) ms.swapT = 0.7;
        if (ms.homeOrder.length === 1) tip(2, 'Hienoa! Vaihda seuraavaan marsuun VAIHDA-napista.', 4);
      }
    }
    if (ms.swapT > 0) { ms.swapT -= dt; if (ms.swapT <= 0 && w.pig.home) w.swap(); }

    const left = TIME - w.t;
    if (left <= 30 && !ms.warned) { ms.warned = true; w.say(70, 100, 'Auto pihassa!', '#ff5d5d', 13, 1.6); w.sfx('ovikello'); tip(5, 'Lapset ovat melkein kotona! Nopeasti!', 3); }
    if (left <= 0) w.lose('Lapset tulivat kotiin ennen marsuja! Yritä uudelleen.');
    if (w.petsOf('tikva')[0].state === 'herd') tip(1, 'Tikva auttaa! Hän paimentaa marsun häkkiin.', 3);
  },

  marks(w) {
    const z = w.zone('cage');
    return w.pig.home ? [] : [[z.x + z.w / 2, z.y - 6, '#fff5b0']];
  },

  labels(w) {
    const z = w.zone('cage');
    return [[z.x + z.w / 2, z.y + z.h + 8, `häkki ${w.ms.homeOrder.length}/3`, '#ffe14d', 10]];
  },

  hud(w) {
    const left = Math.max(0, TIME - w.t), secs = Math.ceil(left);
    const m = Math.floor(secs / 60), s = secs % 60;
    const names = { toto: 'Toto', chico: 'Chico', taco: 'Taco' };
    return {
      obj: 'Kaikki kolme häkkiin! Vaihda marsua napista.',
      clock: `${m}:${String(s).padStart(2, '0')}`,
      meters: [
        { label: 'AIKA', value: left / TIME, color: left < 30 ? '#ff5d5d' : '#7fe0ff', note: `${m}:${String(s).padStart(2, '0')}` },
        { label: 'VAIHDA', text: w.pigs.map((p) => `${names[p.name]}${p.home ? ' ✓' : ''}`).join(' · ') },
      ],
    };
  },
};
