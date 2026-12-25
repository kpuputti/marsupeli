// Mission 12 · Ullakon aarre (any guinea pig, ullakko). Find 3 Christmas
// ornaments in the dark attic and bring them down the hatch. You only see a
// small circle around you and the moonlight; the ornaments twinkle now and
// then. Pilli lurks in the boxes: a box rustles when you come near, and if you
// are still close when it stops, she leaps out and you drop an ornament.
// Simo follows your trail, sniffing.
import { lurkSpots, ornamentSpots } from '../world/rooms/ullakko.js';

export const M12_TIME = 30;
const KINDS = ['ornRed', 'ornGold', 'ornBlue'];
const NAMES = { ornRed: 'Punainen pallo!', ornGold: 'Kultapallo!', ornBlue: 'Sininen pallo!' };
const ICON = { ornRed: '🔴', ornGold: '🟡', ornBlue: '🔵' };

export default {
  id: 'aarre',
  powerTip: {
    toto: 'säikäyttää Pillin ulos laatikosta ja Simon piiloon.',
    chico: 'jähmettää Pillin ja ajaa Simon piiloon.',
    taco: 'piiloudu, kun laatikko rapisee: Pilli ei hyppää.',
  },
  bonuses: [
    { id: 'notCaught', fi: 'Pilli ei yllätä sinua', check: (w) => w.stats.caught === 0 },
    { id: 'fast', fi: `Valmis alle ${Math.floor(M12_TIME / 60)}:${String(M12_TIME % 60).padStart(2, '0')}`, check: (w) => w.t < M12_TIME },
  ],

  setup(w) {
    // which three spots hold the ornaments changes from game to game
    const spots = ornamentSpots.map((s) => [s, w.rng()]).sort((a, b) => a[1] - b[1]).slice(0, 3).map((a) => a[0]);
    spots.forEach(([x, y], i) => w.addItem(KINDS[i], x, y, { orn: true, glint: true }));
    w.addPet('pilli', lurkSpots[1][0], lurkSpots[1][1], { lurkBoxes: lurkSpots, state: 'lurk', speed: 30 });
    w.petsOf('pilli')[0].box = 1;
    w.addPet('simo', 22, 150, { home: [22, 150] });
    w.ms = { got: [], tips: 0, hintT: 6 };
    w.hint = 'Pimeää! Etsi 3 joulukoristetta. Ne välkkyvät välillä.';
  },

  update(w, dt) {
    const ms = w.ms, pig = w.pig;
    if (ms.hintT > 0) { ms.hintT -= dt; if (ms.hintT <= 0) w.hint = null; }
    const tip = (n, text, secs = 4) => { if (ms.tips < n) { ms.tips = n; w.hint = text; ms.hintT = secs; } };
    for (const e of w.events) {
      if (e.type === 'rustle') tip(1, 'Laatikko rapisee! Peräänny, niin Pilli ei hyppää päälle.', 4);
      if (e.type === 'pounce') {
        tip(2, 'Tassu tassu! Koriste putosi. Poimi se takaisin.', 4);
        if (ms.got.length) dropOne(w, pig);
      }
      if (e.type === 'simoSniff') tip(3, 'Nuuh nuuh! Simo seuraa jälkiäsi.', 3);
    }
    if (!pig.hidden && !(pig.stun > 0)) {
      for (const it of w.items) {
        if (!it.orn || it.taken) continue;
        if (Math.abs(it.x - pig.x) < 7 && Math.abs(it.y - pig.y) < 6) {
          it.taken = true;
          ms.got.push(it.kind);
          w.sfx('wheek'); w.sfx('sydan'); w.sparkle(it.x, it.y - 6);
          w.say(it.x, it.y - 18, NAMES[it.kind], '#ffe14d', 12, 1.2);
          if (ms.got.length === 3) { w.hint = 'Kaikki kolme! Nyt alas luukusta.'; ms.hintT = 4; }
        }
      }
    }
    if (ms.got.length === 3 && w.inZone(pig, 'hatch') && !pig.hidden) w.win();
  },

  marks(w) {
    return w.ms.got.length === 3 ? [[60, 226], [70, 228, '#fff5b0']] : [];
  },

  labels(w) {
    const out = [];
    if (w.ms.got.length === 3 || w.t < 5) out.push([60, 224, 'luukku', '#c9bfff', 10]);
    return out;
  },

  hud(w) {
    const p = w.petsOf('pilli')[0];
    const pilli = p.state === 'rustle' ? 'rapisee!' : p.state === 'leap' ? 'HYPPÄÄ!' : p.lurking ? 'laatikossa' : p.state === 'toBox' ? 'hiipii' : 'leikkii';
    return {
      obj: w.ms.got.length === 3 ? 'Alas luukusta!' : `Etsi joulukoristeet pimeästä (${w.ms.got.length}/3).`,
      progress: KINDS.map((k) => ({ icon: w.ms.got.includes(k) ? ICON[k] : '?', got: w.ms.got.includes(k) })),
      meters: [{ label: 'PILLI', text: pilli, color: p.state === 'rustle' || p.state === 'leap' ? '#ff9d3c' : '#7fcf5f' }],
    };
  },
};

// a pounce knocks the last ornament out: it rolls a little way off
function dropOne(w, pig) {
  const kind = w.ms.got.pop();
  const it = w.items.find((i) => i.kind === kind);
  for (const r of [14, 10, 18, 6]) {
    for (let a = 0; a < 8; a++) {
      const ang = (a / 8) * Math.PI * 2 + w.rng();
      const x = pig.x + Math.cos(ang) * r, y = pig.y + Math.sin(ang) * r * 0.6;
      if (w.free(x, y)) { it.x = x; it.y = y; it.taken = false; w.sfx('klik'); w.say(x, y - 10, 'kilin!', '#c9bfff', 10, 0.9); return; }
    }
  }
  it.x = pig.x; it.y = pig.y; it.taken = false;
}
