// Mission 16 · Jouluaamu (finale 2, all three). Christmas morning: each guinea
// pig carries its own present under the tree before the kids wake up (3:00).
// Toopertti got in through the window and flies from perch to perch, and
// every pet chases him (World.chaseStep), bumping guinea pigs in the way: a
// bump drops the present. VAIHDA switches pigs. Toto's VINGU! calls the bird
// (and the whole pack) to Toto; POMOTA backs pets off; Taco can hide. Pulla
// naps in the wide gap of the shelf wall.
import { GAP } from '../world/rooms/joulutalo.js';

export const TIME = 180;
export const M16_FAST = 60;
const GIFTS = { toto: 'giftRed', chico: 'giftGreen', taco: 'giftBlue' };
const GIFT_AT = { toto: [104, 296], chico: [14, 156], taco: [60, 262] };
const UNDER_TREE = [[86, 136], [97, 138], [108, 136]];
const NAMES = { toto: 'Toto', chico: 'Chico', taco: 'Taco' };

export default {
  id: 'jouluaamu',
  rewardText: 'Lahjat ovat kuusen alla, ja lapset heräävät jouluaamuun! Hyvää joulua!',
  powerTip: {
    toto: 'kutsuu Toopertin luoksesi, ja koko lauma seuraa: vie heidät pois muiden tieltä.',
    chico: 'pysäyttää lemmikit hetkeksi ja siirtää Pullan.',
    taco: 'piilossa kukaan ei kaada sinua.',
  },
  bonuses: [
    { id: 'fast', fi: 'Lahjat perillä, kun kello näyttää vielä yli 2:00', check: (w) => w.t < M16_FAST },
    { id: 'noDrop', fi: 'Yksikään lahja ei putoa', check: (w) => !w.stats.dropped },
  ],

  setup(w) {
    for (const pig of w.pigs) {
      const [x, y] = GIFT_AT[pig.name];
      w.addItem(GIFTS[pig.name], x, y, { gift: pig.name, goal: true });
    }
    w.addPet('toopertti', 22, 96, { mode: 'indoor', perches: w.room.perches, stT: 4, perchSecs: 3.5, speed: 48 });
    w.addPet('pulla', GAP[0], GAP[1], { spots: [[30, 262]], solid: true, box: [20, 6] });
    for (const [kind, x, y] of [['tikva', 66, 150], ['taika', 40, 204], ['pilli', 90, 186], ['simo', 30, 140]]) w.addPet(kind, x, y, { chaseBird: true, home: [x, y] });
    w.active = w.pigs.findIndex((p) => p.name === 'chico');
    w.ms = { done: [], swapT: 0, tips: 0, hintT: 6, warned: false, notMine: 0 };
    w.hint = 'Joulu! Vie jokaisen marsun oma lahja kuusen alle ennen kuin lapset heräävät.';
  },

  update(w, dt) {
    const ms = w.ms;
    if (!ms.jingled) { ms.jingled = true; w.sfx('kulkunen'); }
    if (ms.hintT > 0) { ms.hintT -= dt; if (ms.hintT <= 0) w.hint = null; }
    const tip = (n, text, secs = 4) => { if (ms.tips < n) { ms.tips = n; w.hint = text; ms.hintT = secs; } };
    for (const e of w.events) {
      if (e.type === 'petBump') {
        const pig = w.pigs.find((p) => p.name === e.pig);
        if (pig?.carry) dropGift(w, pig);
        tip(2, 'Kops! Lemmikit jahtaavat Tooperttia. Toton VINGU! vie linnun ja lauman muualle.', 4.5);
      }
    }
    for (const pig of w.pigs) {
      if (pig.home) {
        const [sx, sy] = UNDER_TREE[ms.done.indexOf(pig.name)];
        pig.x = sx; pig.y = sy + 6; pig.herd = null; pig.hidden = null; pig.stun = 0;
        continue;
      }
      // pick up your own present (only your own)
      if (!pig.carry && !pig.hidden && !(pig.stun > 0)) {
        // your own present first, even if another one lies on top of it
        const near = (i) => i.gift && !i.taken && !i.placed && Math.abs(i.x - pig.x) < 8 && Math.abs(i.y - pig.y) < 6;
        const it = w.items.find((i) => near(i) && i.gift === pig.name) || w.items.find(near);
        if (it && it.gift === pig.name) {
          it.taken = true; pig.carry = GIFTS[pig.name];
          w.sfx('wheek'); w.sparkle(pig.x, pig.y - 10);
          w.say(pig.x, pig.y - 24, 'Oma lahja!', '#ffe14d', 12, 1);
          tip(1, 'Vie lahja kuusen alle!', 3);
        } else if (it && pig === w.pig && ms.notMine <= 0) {
          ms.notMine = 1.5;
          w.say(pig.x, pig.y - 22, `${NAMES[it.gift]}n lahja!`, '#c9bfff', 10, 1);
        }
      }
      // under the tree
      if (pig.carry && w.inZone(pig, 'tree')) {
        const it = w.items.find((i) => i.gift === pig.name);
        pig.carry = null; pig.home = true;
        ms.done.push(pig.name);
        const [gx, gy] = UNDER_TREE[ms.done.length - 1];
        it.taken = false; it.placed = true; it.x = gx; it.y = gy;
        w.sfx('sydan'); w.sfx('kulkunen'); w.sparkle(gx, gy - 8); w.sparkle(gx, gy - 8, '#ff8fb1');
        w.say(gx, gy - 22, `lahjat ${ms.done.length}/3`, '#ffe14d', 12, 1.4);
        if (ms.done.length >= 3) { w.win(); return; }
        if (pig === w.pig) ms.swapT = 0.7;
        if (ms.done.length === 1) tip(3, 'Hienoa! Vaihda seuraavaan marsuun VAIHDA-napista.', 4);
      }
    }
    if (ms.notMine > 0) ms.notMine -= dt;
    if (ms.swapT > 0) { ms.swapT -= dt; if (ms.swapT <= 0 && w.pig.home) w.swap(); }
    const left = TIME - w.t;
    if (left <= 30 && !ms.warned) { ms.warned = true; w.say(60, 120, 'Lapset heräävät!', '#ff5d5d', 13, 1.6); w.sfx('ovikello'); tip(5, 'Kuuluu askelia! Nopeasti!', 3); }
    if (left <= 0) w.lose('Lapset heräsivät ennen kuin lahjat olivat kuusen alla!');
  },

  marks(w) {
    const pig = w.pig;
    if (pig.home) return [];
    if (pig.carry) return [[96, 130, '#fff5b0']];
    const it = w.items.find((i) => i.gift === pig.name && !i.taken);
    return it ? [[it.x, it.y - 12]] : [];
  },

  labels(w) {
    const out = [[96, 148, `kuusi ${w.ms.done.length}/3`, '#ffe14d', 10]];
    if (w.t < 8) for (const it of w.items) if (it.gift && !it.placed) out.push([it.x, it.y + 9, NAMES[it.gift], '#c9bfff', 9]);
    return out;
  },

  hud(w) {
    // rounded up: 0:00 shows only when time is out
    const left = Math.max(0, TIME - w.t), secs = Math.ceil(left);
    const m = Math.floor(secs / 60), s = secs % 60;
    return {
      obj: w.pig.carry ? 'Vie lahja kuusen alle!' : `Hae ${NAMES[w.pig.name]}n lahja. Vaihda marsua napista.`,
      clock: `${m}:${String(s).padStart(2, '0')}`,
      meters: [
        { label: 'AIKA', value: left / TIME, color: left < 30 ? '#ff5d5d' : '#7fe0ff', note: `${m}:${String(s).padStart(2, '0')}` },
        { label: 'VAIHDA', text: w.pigs.map((p) => `${NAMES[p.name]}${p.home ? ' ✓' : ''}`).join(' · ') },
      ],
    };
  },
};

function dropGift(w, pig) {
  const it = w.items.find((i) => i.gift === pig.name);
  pig.carry = null;
  if (!it) return;
  it.taken = false; it.x = pig.x; it.y = pig.y;
  w.stats.dropped = (w.stats.dropped || 0) + 1;
  w.say(pig.x, pig.y - 26, 'lahja putosi!', '#ffe14d', 10, 1);
}
