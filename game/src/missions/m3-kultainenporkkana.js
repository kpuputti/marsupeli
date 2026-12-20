// Mission 3 · Kultainen porkkana (Toto). Grab the golden carrot from the
// book pile and run back to the door mat. Pilli chases and swats her yarn
// ball after you. VINGU! startles her, but the MELU meter fills.
export default {
  id: 'kultainenporkkana',
  powerTip: { toto: 'säikäyttää Pillin hetkeksi, mutta MELU-mittari täyttyy.' },
  bonuses: [
    { id: 'notCaught', fi: 'Pilli ei saa sinua kiinni', check: (w) => w.stats.caught === 0 },
    { id: 'quiet', fi: 'MELU-mittari ei täyty', check: (w) => !w.ms.loud },
  ],

  setup(w) {
    const yarn = w.addItem('yarn', 86, 194, { rolling: false, vx: 0, vy: 0 });
    w.addPet('pilli', 100, 192, { home: [100, 192], range: 38, speed: 28, swatEvery: 3.5, yarn: yarn.id });
    w.addItem('golden', 60, 162, { lift: 18, float: true, goal: true });
    w.ms = { got: false, loud: false, tips: 0, hintT: 5, noisePerVingu: 0.34 };
    w.hint = 'Hae kultainen porkkana kirjapinon päältä!';
  },

  update(w, dt) {
    const ms = w.ms, pig = w.pig, pilli = w.petsOf('pilli')[0];
    if (ms.hintT > 0) { ms.hintT -= dt; if (ms.hintT <= 0) w.hint = null; }
    const tip = (n, text, secs = 4) => { if (ms.tips < n) { ms.tips = n; w.hint = text; ms.hintT = secs; } };
    w.noise = Math.max(0, w.noise - dt * 0.045);
    if (w.noise >= 0.999 && !ms.loud) {
      ms.loud = true;
      pilli.excitedT = 7;
      w.say(pig.x, pig.y - 30, 'liian kovaa!', '#ff5d5d', 12, 1.4);
      tip(3, 'MELU täyttyi! Pilli innostui ihan hurjasti.');
    }
    if (pilli.state === 'chase') tip(1, 'Pilli haluaa leikkiä! Juokse karkuun tai paina VINGU!', 4);

    if (!ms.got && w.inZone(pig, 'pile')) {
      ms.got = true;
      pig.carry = 'golden';
      const it = w.items.find((i) => i.goal);
      it.taken = true;
      w.sfx('hattu'); w.sparkle(pig.x, pig.y - 12); w.sparkle(pig.x, pig.y - 12, '#fff5b0');
      w.say(pig.x, pig.y - 24, 'KULTAINEN PORKKANA!', '#ffe14d', 12, 1.6);
      // now Pilli really wants to play
      pilli.excitedT = 3; pilli.swatT = 0.8; pilli.range = 48;
      tip(2, 'Juokse takaisin ovelle! Pilli lähettää lankakerän perääsi.', 4);
    }
    if (ms.got && w.inZone(pig, 'door')) w.win();
  },

  marks(w) {
    if (w.ms.got) return [[12, 244], [30, 246, '#fff5b0']];
    return [[48, 140], [72, 136], [60, 132, '#fff5b0']];
  },

  labels(w) {
    const out = [];
    if (!w.ms.got) out.push([60, 128, 'Kultainen porkkana', '#ffe14d', 11]);
    else out.push([21, 238, 'ovi', '#c9bfff', 10]);
    const p = w.petsOf('pilli')[0];
    if (w.t < 8) out.push([p.x, p.y + 10, 'Pilli', '#c9bfff', 10]);
    return out;
  },

  hud(w) {
    const p = w.petsOf('pilli')[0];
    const note = w.ms.loud && p.excitedT > 0 ? 'Pilli villiintyi!' : p.state === 'chase' ? 'Pilli innostui!' : '';
    return {
      obj: w.ms.got ? 'Juokse takaisin ovelle!' : 'Hae porkkana kirjapinon päältä. Pilli haluaa leikkiä!',
      meters: [{ label: 'MELU', value: w.noise, color: w.noise > 0.65 ? '#ff5d5d' : '#ff9d3c', note }],
    };
  },
};
