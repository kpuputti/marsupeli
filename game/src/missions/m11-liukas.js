// Mission 11 · Liukas lattia (Chico, kylpyhuone). Carry 3 cucumber slices
// from the face-mask bowl on the tub edge to the laundry basket. The wet tiles
// slide (you keep going after you let go); the bath mats grip. Loose slices on
// the floor get eaten when you slide over them (MAHA). Taika naps by the tub
// and licks you if you come near; Simo comes sniffing.
import { BOWL, looseSlices } from '../world/rooms/kylpyhuone.js';

export const M11_TIME = 32;

export default {
  id: 'liukas',
  powerTip: { chico: 'tuijota Taikaa tai Simoa, niin he perääntyvät.' },
  bonuses: [
    { id: 'dry', fi: 'Taika ei nuolaise sinua', check: (w) => w.stats.licked === 0 },
    { id: 'fast', fi: `Valmis alle ${Math.floor(M11_TIME / 60)}:${String(M11_TIME % 60).padStart(2, '0')}`, check: (w) => w.t < M11_TIME },
  ],

  setup(w) {
    w.ms = { left: 3, got: 0, bowl: [], tips: 0, hintT: 6 };
    for (let i = 0; i < 3; i++) w.ms.bowl.push(w.addItem('snack', BOWL[0] - 5 + i * 5, BOWL[1], { lift: 10 }).id);
    for (const [x, y] of looseSlices) w.addItem('snack', x, y, { snack: true });
    w.addPet('taika', 52, 146, { home: [52, 146], wakeR: 26, speed: 22 });
    w.addPet('simo', 22, 160, { home: [22, 160] });
    w.hint = 'Lattia on liukas! Matoilla pysyt paikallasi.';
  },

  update(w, dt) {
    const ms = w.ms, pig = w.pig;
    if (ms.hintT > 0) { ms.hintT -= dt; if (ms.hintT <= 0) w.hint = null; }
    const tip = (n, text, secs = 4) => { if (ms.tips < n) { ms.tips = n; w.hint = text; ms.hintT = secs; } };
    for (const e of w.events) {
      if (e.type === 'bonk') tip(1, 'Bonk! Päästä irti ajoissa, niin liu’ut perille.', 3.5);
      if (e.type === 'licked') tip(3, 'SLURP! Märkä marsu on hidas. POMOTA pitää Taikan loitolla.', 4);
      if (e.type === 'simoSniff') tip(4, 'Nuuh nuuh! Simo pysäytti sinut. POMOTA ajaa hänet piiloon.', 4);
    }
    // loose slices get eaten when you slide or walk over them
    for (const it of w.items) {
      if (!it.snack || it.taken) continue;
      if (Math.abs(it.x - pig.x) < 6 && Math.abs(it.y - pig.y) < 4) {
        it.taken = true;
        w.eat(pig, 0.36, 'nam!');
        if (pig.stomach > 0.6 && !pig.ache) tip(2, 'Maha täyttyy! Liu’u viipaleiden ohi.', 3.5);
      }
    }
    // take a slice from the bowl
    if (!pig.carry && ms.left > 0 && w.inZone(pig, 'bowl')) {
      ms.left--;
      pig.carry = 'snack';
      const it = w.items.find((i) => i.id === ms.bowl.shift());
      if (it) it.taken = true;
      w.sfx('wheek'); w.sparkle(pig.x, pig.y - 10, '#7fcf5f');
      w.say(pig.x, pig.y - 22, 'Kurkkua!', '#7fcf5f', 12);
      tip(1, 'Vie viipale pyykkikoriin. Varo liukasta lattiaa!', 3);
    }
    // deliver it to the laundry basket
    if (pig.carry === 'snack' && w.inZone(pig, 'nest')) {
      pig.carry = null;
      ms.got++;
      w.addItem('snack', 12 + ms.got * 5, 190, { lift: 2 });
      w.sfx('sydan'); w.sparkle(pig.x, pig.y - 8, '#7fcf5f');
      w.say(pig.x, pig.y - 22, `${ms.got}/3`, '#ffe14d', 14);
      if (ms.got >= 3) w.win();
    }
  },

  marks(w) {
    if (w.pig.carry) return [[22, 212], [34, 214, '#fff5b0']];
    return w.ms.left > 0 ? [[BOWL[0], BOWL[1] - 16]] : [];
  },

  labels(w) {
    const out = [];
    if (!w.pig.carry && w.ms.left > 0 && w.t < 10) out.push([BOWL[0], BOWL[1] - 24, 'kurkkuviipaleet', '#ffe14d', 10]);
    if (w.pig.carry || w.t < 6) out.push([20, 178, 'pyykkikori', '#c9bfff', 10]);
    if (w.t < 7) {
      const t = w.petsOf('taika')[0];
      out.push([t.x, t.y + 10, 'Taika', '#c9bfff', 10]);
      out.push([57, 200, 'matto pitää', '#9fd8ff', 9]);
    }
    return out;
  },

  hud(w) {
    const pig = w.pig, s = w.petsOf('simo')[0];
    return {
      obj: pig.carry ? 'Vie viipale pyykkikoriin!' : 'Hae kurkkuviipale ammeen reunalta.',
      progress: [0, 1, 2].map((i) => ({ icon: '🥒', got: i < w.ms.got })),
      meters: [
        { label: 'MAHA', value: pig.stomach, color: pig.ache ? '#ff5d5d' : '#ff9d3c', note: pig.ache ? 'Mahakipu!' : pig.stomach > 0.5 ? 'Älä ahmi!' : '' },
        ...(pig.wet > 0 ? [{ label: 'TILA', text: `MÄRKÄ · hidas ${Math.ceil(pig.wet)} s` }] : pig.freeze > 0 ? [{ label: 'SIMO', text: `nuuskii sinua · ${Math.ceil(pig.freeze)} s` }] : s.state === 'seek' && s.target === pig ? [{ label: 'SIMO', text: 'tulossa!', color: '#ff9d3c' }] : []),
      ],
    };
  },
};
