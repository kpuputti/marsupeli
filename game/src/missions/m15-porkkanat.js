// Mission 15 · Kellarin porkkanat (Chico, kellari). Pull 5 winter carrots out
// of the sand crates and carry them, one at a time, to the basket. Pulling
// takes 2 s of standing still (a ring fills); moving or being herded cancels
// it. Tikva patrols around the crates, and only Toopertti's knocks on the
// little window (or a POMOTA) make her look away. Pulla sleeps on the warm
// pipe in the shortcut. "Älä syö niitä!": stand still with a carrot and
// Chico starts nibbling it (MAHA); a carrot nibbled up is gone.
import { PULL_SPOTS, PULLA_SPOT, PULLA_ASIDE } from '../world/rooms/kellari.js';

export const PULL = 2, NIBBLE_AFTER = 1.2, EAT_ALL = 2.5, NEED = 5;
export const M15_TIME = 38;

export default {
  id: 'porkkanat',
  powerTip: { chico: 'tuijota Tikvaa, niin hän perääntyy hetkeksi. Pullakin siirtyy.' },
  bonuses: [
    { id: 'fast', fi: `Valmis alle ${Math.floor(M15_TIME / 60)}:${String(M15_TIME % 60).padStart(2, '0')}`, check: (w) => w.t < M15_TIME },
    { id: 'noNibble', fi: 'Et syö yhtään porkkanaa', check: (w) => !w.stats.carrotsEaten },
  ],

  setup(w) {
    PULL_SPOTS.forEach(([x, y]) => w.addItem('carrot', x, y - 4, { pull: true, lift: 5, sx: x, sy: y }));
    w.addPet('tikva', 64, 150, { route: [[64, 150], [64, 196], [110, 196], [110, 140], [64, 116], [14, 116], [64, 116]], sight: 42, speed: 20 });
    w.addPet('pulla', PULLA_SPOT[0], PULLA_SPOT[1], { spots: [PULLA_ASIDE], solid: true, box: [22, 6] });
    w.addPet('toopertti', 84, 92, { windows: w.room.windows, firstIn: 6, every: 6 });
    w.ms = { got: 0, pullT: 0, still: 0, spot: null, tips: 0, hintT: 6 };
    w.hint = 'Nyhdä 5 porkkanaa hiekasta. Seiso paikallasi, kun nyhdät!';
  },

  update(w, dt) {
    const ms = w.ms, pig = w.pig;
    if (ms.hintT > 0) { ms.hintT -= dt; if (ms.hintT <= 0) w.hint = null; }
    const tip = (n, text, secs = 4) => { if (ms.tips < n) { ms.tips = n; w.hint = text; ms.hintT = secs; } };
    for (const e of w.events) {
      if (e.type === 'knock') tip(2, 'KOP KOP! Tikva katsoo ikkunaan: nyt nyhtämään!', 3.5);
      if (e.type === 'herded') {
        tip(3, 'Tikva paimensi sinut koriin. Odota koputusta tai paina POMOTA.', 4);
        if (pig.carry === 'carrot') dropCarrot(w, pig);
      }
    }
    // pulling: stand still right in front of a carrot
    const spot = !pig.carry && !pig.herd && !pig.moving && !(pig.stun > 0) && w.items.find((i) => i.pull && !i.taken && Math.abs(i.sx - pig.x) < 6 && Math.abs(i.sy - pig.y) < 5);
    if (spot && spot === ms.spot) {
      const before = ms.pullT;
      ms.pullT += dt;
      if (Math.floor(before * 3) !== Math.floor(ms.pullT * 3)) { w.say(pig.x + 8, pig.y - 20, 'nyh!', '#f08a2c', 10, 0.6); w.sfx('tick'); }
      if (ms.pullT >= PULL) {
        spot.taken = true;
        pig.carry = 'carrot';
        ms.pullT = 0; ms.spot = null; ms.still = 0;
        w.sfx('pops'); w.sfx('wheek'); w.sparkle(pig.x, pig.y - 12, '#f08a2c');
        w.say(pig.x, pig.y - 24, 'PLOP!', '#f08a2c', 14, 1);
        tip(1, 'Vie porkkana koriin. Älä jää seisomaan, tai Chico maistaa sitä!', 4);
      }
    } else {
      if (ms.pullT > 0.3 && !spot) w.say(pig.x, pig.y - 20, 'hups', '#c9bfff', 9, 0.6);
      ms.pullT = 0; ms.spot = spot || null;
    }
    // standing still with a carrot: nibble nibble
    if (pig.carry === 'carrot' && !pig.moving && !pig.herd && !(pig.stun > 0)) {
      ms.still += dt;
      if (ms.still > NIBBLE_AFTER) {
        const was = ms.still - dt - NIBBLE_AFTER;
        if (Math.floor(Math.max(0, was) * 2) !== Math.floor((ms.still - NIBBLE_AFTER) * 2)) w.eat(pig, 0.12, 'rouskis');
        if (was <= 0) { w.stats.nibbled = (w.stats.nibbled || 0) + 1; tip(4, 'Chico maistaa porkkanaa! Liiku, niin se ei katoa.', 3); }
        if (ms.still - NIBBLE_AFTER >= EAT_ALL) {
          pig.carry = null; ms.still = 0;
          w.stats.carrotsEaten = (w.stats.carrotsEaten || 0) + 1;
          w.say(pig.x, pig.y - 24, 'syötiin...', '#ff9d3c', 11, 1.2);
          w.sfx('maha');
          // a new carrot in the sand, so it can always be finished
          const free = w.items.find((i) => i.pull && i.taken && !i.home);
          if (free) free.taken = false;
        }
      }
    } else ms.still = 0;
    // deliver
    if (pig.carry === 'carrot' && w.inZone(pig, 'nest')) {
      pig.carry = null; ms.still = 0;
      ms.got++;
      const it = w.addItem('carrot', 14 + ms.got * 4, 205 + (ms.got % 2) * 2, { lift: 2 });
      it.home = true;
      w.sfx('sydan'); w.sparkle(pig.x, pig.y - 8, '#f08a2c');
      w.say(pig.x, pig.y - 22, `${ms.got}/${NEED}`, '#ffe14d', 14);
      if (ms.got >= NEED) w.win();
    }
  },

  marks(w) {
    if (w.pig.carry === 'carrot') return [[22, 192], [32, 194, '#fff5b0']];
    return w.t < 6 ? w.items.filter((i) => i.pull && !i.taken).map((i) => [i.sx, i.sy - 14]) : [];
  },

  labels(w) {
    const out = [];
    if (w.t < 7) out.push([22, 220, 'kori', '#c9bfff', 9]);
    if (w.t < 8) out.push([84, 102, 'ikkuna', '#7fe0ff', 9]);
    return out;
  },

  // the pulling ring around Chico
  drawOver(g, w) {
    const ms = w.ms, pig = w.pig;
    if (ms.pullT <= 0) return;
    const k = Math.min(1, ms.pullT / PULL), cx = Math.round(pig.x), cy = Math.round(pig.y - 26);
    g.fillStyle = '#3a3358';
    for (let a = 0; a < Math.PI * 2; a += 0.3) g.fillRect(Math.round(cx + Math.cos(a) * 5), Math.round(cy + Math.sin(a) * 5), 1, 1);
    g.fillStyle = '#f08a2c';
    for (let a = 0; a < Math.PI * 2 * k; a += 0.15) g.fillRect(Math.round(cx + Math.sin(a) * 5), Math.round(cy - Math.cos(a) * 5), 1, 1);
  },

  hud(w) {
    const pig = w.pig, tk = w.petsOf('tikva')[0];
    const tikva = tk.lure ? 'katsoo ikkunaan' : tk.state === 'herd' ? 'paimentaa!' : tk.state === 'sniff' ? 'nuuskii papanaa' : tk.state === 'backoff' || tk.state === 'rest' ? 'perääntyy' : tk.alarm > 0.2 ? 'huomasi sinut!' : 'vartioi';
    return {
      obj: pig.carry === 'carrot' ? 'Vie porkkana koriin!' : `Nyhdä porkkanat hiekasta (${w.ms.got}/${NEED}).`,
      progress: Array.from({ length: NEED }, (_, i) => ({ icon: '🥕', got: i < w.ms.got })),
      meters: [
        { label: 'TIKVA', text: tikva, color: tk.state === 'herd' || tk.alarm > 0.2 ? '#ff5d5d' : '#7fcf5f' },
        { label: 'MAHA', value: pig.stomach, color: pig.ache ? '#ff5d5d' : '#ff9d3c', note: pig.ache ? 'Mahakipu!' : '' },
      ],
    };
  },
};

function dropCarrot(w, pig) {
  pig.carry = null;
  // it pops back into the sand where it came from
  const spot = w.items.find((i) => i.pull && i.taken && !i.home);
  if (spot) spot.taken = false;
  w.say(pig.x, pig.y - 18, 'porkkana putosi!', '#f08a2c', 10, 1);
}
