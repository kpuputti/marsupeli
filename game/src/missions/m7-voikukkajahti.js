// Mission 7 · Voikukkajahti (Chico). Carry 5 dandelions to the nest by the
// back door. Walking over a dandelion picks it up; walking over another one
// while carrying eats it (nam!), and so do the clovers. Taika suns herself
// on her blanket: get close and she wakes up and licks you (MÄRKÄ, slow).
// POMOTA makes her back off.
const NEED = 5;
const DANDELIONS = [[22, 140], [104, 156], [58, 178], [48, 214], [96, 196], [26, 236], [70, 246], [100, 252]];
const CLOVERS = [[40, 160], [78, 168], [64, 206], [88, 218], [34, 226], [56, 236], [18, 172]];

export default {
  id: 'voikukkajahti',
  powerTip: { chico: 'saa Taikan perääntymään.' },
  bonuses: [
    { id: 'noAche', fi: 'Ei mahakipua', check: (w) => w.stats.ache === 0 },
    { id: 'dry', fi: 'Taika ei nuolaise', check: (w) => w.stats.licked === 0 },
  ],

  setup(w) {
    w.addPet('taika', 36, 200, { home: [36, 200], wakeR: 30 });
    for (const [x, y] of DANDELIONS) w.addItem('dandelion', x, y, { flower: true });
    for (const [x, y] of CLOVERS) w.addItem('clover', x, y, { snack: true });
    w.ms = { delivered: 0, tips: 0, hintT: 5 };
    w.hint = 'Kävele voikukan päälle, niin otat sen mukaan. Vie se kotipesään oven viereen!';
  },

  update(w, dt) {
    const ms = w.ms, pig = w.pig;
    if (ms.hintT > 0) { ms.hintT -= dt; if (ms.hintT <= 0) w.hint = null; }
    const tip = (n, text, secs = 4) => { if (ms.tips < n) { ms.tips = n; w.hint = text; ms.hintT = secs; } };
    const touching = (it) => Math.abs(it.x - pig.x) < 7 && Math.abs(it.y - pig.y) < 5;

    for (const it of w.items) {
      if (it.taken || !touching(it)) continue;
      if (it.snack) {
        it.taken = true;
        w.eat(pig, 0.3, 'nam, apila!');
      } else if (it.flower && !pig.carry) {
        it.taken = true;
        pig.carry = 'dandelion';
        w.sfx('klik');
        w.say(pig.x, pig.y - 22, 'voikukka!', '#ffe14d', 11, 0.9);
        tip(1, 'Vie voikukka kotipesään. Älä kävele toisen voikukan yli, tai syöt sen!', 4);
      } else if (it.flower && pig.carry) {
        it.taken = true;
        w.eat(pig, 0.35, 'nam, voikukka!');
        tip(2, 'Hups, söit voikukan! Kierrä muut voikukat, kun kannat yhtä.', 4);
      }
      if (pig.stomach > 0.55 && !pig.ache) tip(3, 'Maha täyttyy! Älä ahmi, tai tulee mahakipu.');
      if (pig.ache) tip(4, 'Mahakipu! Chico on hidas ja papanoita tulee itsestään.');
    }

    if (pig.carry === 'dandelion' && w.inZone(pig, 'nest')) {
      pig.carry = null;
      ms.delivered++;
      w.sfx('sydan');
      w.sparkle(pig.x, pig.y - 10);
      w.say(pig.x, pig.y - 24, ms.delivered >= NEED ? 'VALMIS!' : `${ms.delivered}/${NEED}`, '#ffe14d', 13, 1.2);
      if (ms.delivered >= NEED) { w.win(); return; }
    }

    // never run out: a new dandelion pops up if too many got eaten
    const left = w.items.filter((i) => i.flower && !i.taken).length + (pig.carry ? 1 : 0);
    if (ms.delivered + left < NEED) {
      // not next to the pig, and never on top of a flower that is still there
      const empty = DANDELIONS.filter(([x, y]) => !w.items.some((i) => i.flower && !i.taken && Math.hypot(i.x - x, i.y - y) < 12));
      const free = empty.filter(([x, y]) => Math.hypot(x - pig.x, y - pig.y) > 30);
      const pool = free.length ? free : empty.length ? empty : DANDELIONS;
      const [x, y] = pool[Math.floor(w.rng() * pool.length)];
      w.addItem('dandelion', x, y, { flower: true });
      w.puff(x, y - 3, '#ffe14d', 6, 10);
      w.say(x, y - 12, 'uusi!', '#ffe14d', 10, 1);
    }

    const taika = w.petsOf('taika')[0];
    if (taika.state === 'wake') tip(5, 'Taika heräsi! Paina POMOTA, niin hän perääntyy.', 3);
  },

  marks(w) {
    if (w.pig.carry) { const z = w.zone('nest'); return [[z.x + z.w / 2, z.y + 2, '#fff5b0']]; }
    return w.items.filter((i) => i.flower && !i.taken).map((i) => [i.x, i.y - 8, '#fff5b0']);
  },

  labels(w) {
    const z = w.zone('nest');
    return [[z.x + z.w / 2, z.y + z.h + 6, 'kotipesä', '#ffffff', 9]];
  },

  hud(w) {
    const pig = w.pig;
    return {
      obj: pig.carry ? 'Vie voikukka kotipesään!' : 'Vie 5 voikukkaa kotipesään. Älä syö niitä!',
      progress: Array.from({ length: NEED }, (_, i) => ({ icon: '🌼', got: i < w.ms.delivered })),
      meters: [
        { label: 'MAHA', value: pig.stomach, color: pig.ache ? '#ff5d5d' : '#ff9d3c', note: pig.ache ? 'Mahakipu!' : pig.stomach > 0.5 ? 'Älä ahmi!' : '' },
        { label: 'TILA', text: pig.wet > 0 ? `MÄRKÄ · hidas ${Math.ceil(pig.wet)} s` : 'kuiva' },
      ],
    };
  },
};
