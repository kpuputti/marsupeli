// Mission 2 · Kurkkuryöstö (Chico). Carry three vegetables from the crate to
// the towel nest. Pulla naps in front of the crate and won't move: POMOTA
// her aside. Snacks on the floor fill the MAHA meter; full = stomach ache.
const TARGET = 120;
const BLOCK = [19, 152], ASIDE = [64, 128];
const VEG = ['cucumber', 'carrot', 'pepper'];
const ICON = { cucumber: '🥒', carrot: '🥕', pepper: '🫑' };
const SNACKS = [[52, 136, 'snack'], [86, 184, 'leaf'], [26, 194, 'snack'], [62, 204, 'leaf'], [104, 150, 'snack'], [16, 232, 'leaf'], [70, 238, 'snack'], [44, 182, 'leaf'], [96, 202, 'snack'], [30, 160, 'leaf']];

export default {
  id: 'kurkkuryosto',
  powerTip: { chico: 'tuijota Pullaa, niin hän siirtyy pois tieltä.' },
  bonuses: [
    { id: 'noAche', fi: 'Ei mahakipua (älä ahmi välipaloja)', check: (w) => w.stats.ache === 0 },
    { id: 'fast', fi: `Alle ${TARGET / 60}:00`, check: (w) => w.t < TARGET },
  ],

  setup(w) {
    const pulla = w.addPet('pulla', BLOCK[0], BLOCK[1], { spots: [ASIDE], solid: true });
    pulla.box = [28, 7];
    w.ms = { left: [...VEG], done: [], vegItems: [], tips: 0, hintT: 5 };
    // vegetables sticking out of the crate
    VEG.forEach((k, i) => w.ms.vegItems.push(w.addItem(k, 11 + i * 8, 135, { lift: 15 }).id));
    for (const [x, y, k] of SNACKS) w.addItem(k, x, y, { snack: true });
    w.hint = 'Hae vihannekset laatikosta. Pulla nukkuu tiellä: paina POMOTA!';
  },

  update(w, dt) {
    const ms = w.ms, pig = w.pig, pulla = w.petsOf('pulla')[0];
    if (ms.hintT > 0) { ms.hintT -= dt; if (ms.hintT <= 0) w.hint = null; }
    const tip = (n, text, secs = 4) => { if (ms.tips < n) { ms.tips = n; w.hint = text; ms.hintT = secs; } };

    // snacks get eaten when you walk over them
    for (const it of w.items) {
      if (!it.snack || it.taken) continue;
      if (Math.abs(it.x - pig.x) < 7 && Math.abs(it.y - pig.y) < 5) {
        it.taken = true;
        w.eat(pig, 0.3, 'nam nam!');
        if (pig.stomach > 0.55 && !pig.ache) tip(2, 'Maha täyttyy! Älä ahmi, tai tulee mahakipu.');
        if (pig.ache) tip(3, 'Mahakipu! Chico on hidas ja papanoita tulee itsestään. Lepää hetki.');
      }
    }

    // pick up a vegetable
    if (!pig.carry && ms.left.length && w.inZone(pig, 'crate')) {
      const k = ms.left.shift();
      pig.carry = k;
      const id = ms.vegItems.shift();
      const it = w.items.find((i) => i.id === id);
      if (it) it.taken = true;
      w.sfx('wheek'); w.sparkle(pig.x, pig.y - 10);
      w.say(pig.x, pig.y - 22, { cucumber: 'Kurkku!', carrot: 'Porkkana!', pepper: 'Paprika!' }[k], '#7fcf5f', 13);
      tip(1, 'Vie se kotipesään!', 3);
    }
    // deliver
    if (pig.carry && w.inZone(pig, 'nest')) {
      ms.done.push(pig.carry);
      w.addItem(pig.carry, 92 + ms.done.length * 5, 229);
      pig.carry = null;
      w.sfx('sydan'); w.sparkle(pig.x, pig.y - 8, '#7fcf5f');
      w.say(pig.x, pig.y - 22, `${ms.done.length}/3`, '#ffe14d', 14);
      if (ms.done.length === VEG.length) { w.win(); return; }
      // Pulla misses her warm spot and strolls back to it
      if (pulla.state === 'sleep' && Math.hypot(pulla.x - BLOCK[0], pulla.y - BLOCK[1]) > 2) {
        pulla.spots = [BLOCK]; pulla.state = 'walk';
        w.say(pulla.x, pulla.y - 20, 'mrr...', '#f0953d', 11);
        ms.returning = true;
      }
    }
    if (ms.returning && pulla.state === 'sleep') { ms.returning = false; pulla.spots = [ASIDE]; }
  },

  marks(w) {
    if (w.pig.carry) return [[92, 222], [106, 224, '#fff5b0']];
    return w.ms.left.length ? [[6, 116], [30, 114], [18, 110, '#fff5b0']] : [];
  },

  labels(w) {
    const out = [];
    if (!w.pig.carry && w.ms.left.length) out.push([19, 106, 'Vihannekset', '#ffe14d', 11]);
    if (w.pig.carry || w.t < 6) out.push([99, 216, 'kotipesä', '#c9bfff', 10]);
    const p = w.petsOf('pulla')[0];
    if (w.t < 8 && p) out.push([p.x, p.y + 10, 'Pulla', '#c9bfff', 10]);
    return out;
  },

  hud(w) {
    const pig = w.pig;
    return {
      obj: pig.carry ? 'Vie vihannes kotipesään!' : 'Hae vihannes laatikosta. Pulla nukkuu tiellä.',
      progress: VEG.map((k) => ({ icon: ICON[k], got: w.ms.done.includes(k) })),
      meters: [{ label: 'MAHA', value: pig.stomach, color: pig.ache ? '#ff5d5d' : '#ff9d3c', note: pig.ache ? 'Mahakipu!' : pig.stomach > 0.5 ? 'Älä ahmi!' : '' }],
    };
  },
};
