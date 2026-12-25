// Mission 9 · Kuka koputtaa? (Toto, lasikuisti). Carry 4 sunflower seeds, one
// at a time, to Toto's stash on the door mat. Pilli guards the veranda and chases you, but
// each time Toopertti knocks she leaps to the glass: that's your chance.
// Toto's VINGU! calls Toopertti to the window nearest to Toto.
// Getting caught by Pilli makes you drop the seed you carry.
import { seedSpots } from '../world/rooms/lasikuisti.js';

export const M9_TIME = 55;

export default {
  id: 'koputus',
  powerTip: { toto: 'kutsuu Toopertin lähimpään ikkunaan. Pilli ryntää perässä!' },
  bonuses: [
    { id: 'notCaught', fi: 'Pilli ei saa sinua kiinni', check: (w) => w.stats.caught === 0 },
    { id: 'fast', fi: `Valmis alle ${Math.floor(M9_TIME / 60)}:${String(M9_TIME % 60).padStart(2, '0')}`, check: (w) => w.t < M9_TIME },
  ],

  setup(w) {
    for (const [x, y] of seedSpots) w.addItem('seed', x, y, { goal: true });
    w.addPet('pilli', 60, 186, { home: [60, 186], range: 46, speed: 30 });
    w.addPet('toopertti', w.room.windows[2].x, 99, { windows: w.room.windows, firstIn: 4, every: 8, lureSecs: 5 });
    w.ms = { got: 0, tips: 0, hintT: 6, calls: 0 };
    w.hint = 'Kerää siemenet. Kun Toopertti koputtaa, Pilli ryntää ikkunaan!';
  },

  update(w, dt) {
    const ms = w.ms, pig = w.pig, pilli = w.petsOf('pilli')[0];
    if (ms.hintT > 0) { ms.hintT -= dt; if (ms.hintT <= 0) w.hint = null; }
    const tip = (n, text, secs = 4) => { if (ms.tips < n) { ms.tips = n; w.hint = text; ms.hintT = secs; } };
    for (const e of w.events) {
      if (e.type === 'knock') tip(1, 'KOP KOP! Pilli ryntäsi ikkunaan. Nyt!', 3.5);
      if (e.type === 'tooperttiCalled') ms.calls++;
      if (e.type === 'pounce' && pig.carry === 'seed') dropSeed(w, pig, pilli);
    }
    if (pilli.state === 'chase') tip(2, 'Pilli huomasi sinut! Juokse karkuun.', 3);
    if (w.t > 18 && !ms.calls) tip(3, 'Vinkki: VINGU! kutsuu Toopertin lähimpään ikkunaan.', 5);
    if (!pig.carry) {
      for (const it of w.items) {
        if (it.kind !== 'seed' || it.taken || it.stashed || pig.stun > 0) continue;
        if (Math.abs(it.x - pig.x) < 7 && Math.abs(it.y - pig.y) < 6) {
          it.taken = true;
          pig.carry = 'seed';
          w.sfx('klik');
          w.say(pig.x, pig.y - 22, 'siemen!', '#ffe14d', 11, 0.9);
          tip(4, 'Vie siemen ovimatolle, Toton kätköön.', 3);
          break;
        }
      }
    } else if (pig.carry === 'seed' && w.inZone(pig, 'door')) {
      pig.carry = null;
      const it = w.items.find((i) => i.kind === 'seed' && i.taken && !i.stashed);
      if (it) { it.stashed = true; it.x = 12 + ms.got * 6; it.y = 238; it.taken = false; }
      ms.got++;
      w.sfx('sydan');
      w.sparkle(pig.x, pig.y - 8);
      w.say(pig.x, pig.y - 22, ms.got === 4 ? 'kaikki!' : `${ms.got}/4`, '#ffe14d', 12, 1.0);
      if (ms.got >= 4) w.win();
    }
  },

  marks(w) {
    if (w.pig.carry === 'seed') return [[14, 222], [28, 224, '#fff5b0']];
    return w.items.filter((i) => i.kind === 'seed' && !i.taken && !i.stashed).map((i) => [i.x, i.y - 7]);
  },

  labels(w) {
    const out = [];
    if (w.t < 6) out.push([26, 140, 'siemenet', '#ffe14d', 10]);
    if (w.pig.carry === 'seed') out.push([21, 220, 'kätkö', '#c9bfff', 10]);
    const p = w.petsOf('pilli')[0];
    if (w.t < 8) out.push([p.x, p.y + 10, 'Pilli', '#c9bfff', 10]);
    return out;
  },

  hud(w) {
    const p = w.petsOf('pilli')[0];
    const pilli = p.lure ? `ikkunalla · ${Math.ceil(p.lure.t)} s` : p.state === 'chase' ? 'jahtaa!' : p.state === 'pounce' ? 'tassu tassu!' : 'vahtii';
    return {
      obj: w.pig.carry === 'seed' ? 'Vie siemen ovimatolle!' : 'Kerää siemenet, kun Pilli katsoo ikkunasta.',
      progress: [0, 1, 2, 3].map((i) => ({ icon: '•', got: i < w.ms.got })),
      meters: [{ label: 'PILLI', text: pilli, color: p.lure ? '#7fcf5f' : '#f29ad0' }],
    };
  },
};

// Pilli's pounce knocks one seed loose: it lands a little away from her.
function dropSeed(w, pig, pilli) {
  const it = w.items.find((i) => i.kind === 'seed' && i.taken && !i.stashed);
  pig.carry = null;
  if (!it) return;
  const b = w.room.bounds, ax = pig.x - pilli.x || 1, ay = pig.y - pilli.y, d = Math.hypot(ax, ay) || 1;
  let x = pig.x + (ax / d) * 16, y = pig.y + (ay / d) * 10;
  for (let k = 0; k < 8 && !w.free(x, y, [6, 3]); k++) { x = pig.x + Math.cos(k) * 14; y = pig.y + Math.sin(k) * 10; }
  if (!w.free(x, y, [6, 3])) { x = pig.x; y = pig.y; }
  it.x = Math.round(Math.max(b.x + 4, Math.min(b.x + b.w - 4, x)));
  it.y = Math.round(Math.max(b.y + 4, Math.min(b.y + b.h - 4, y)));
  it.taken = false;
  w.say(pig.x, pig.y - 30, 'siemen putosi!', '#f29ad0', 11, 1.2);
}
