// Mission 16 bot: one pig at a time, fetch its present and carry it to the
// tree. When a chasing pet is about to run into us: Chico stares (POMOTA),
// Taco hides, Toto waits. Toto calls the bird to the hall first, so the pack
// leaves the living room while the others carry.
import { walkTo, avoidPets } from '../bot.js';

export function m16Bot(w, step) {
  const near = (r) => w.pets.find((p) => p.chaseBird && p.state === 'chase' && p.moving && Math.hypot(p.x - w.pig.x, p.y - w.pig.y) < r);
  const st = (inp) => {
    const pig = w.pig;
    if (pig.stun > 0 || pig.home) { step(inp); return; }
    const p = near(pig.name === 'taco' ? 28 : 24);
    if (p && pig.powerCd <= 0 && pig.carry) {
      if (pig.name === 'chico') {
        const dx = p.x - pig.x, dy = p.y - 4 - (pig.y - 4), m = Math.hypot(dx, dy) || 1;
        step({ x: (dx / m) * 0.2, y: (dy / m) * 0.2 });
        step({ x: 0, y: 0, power: true });
        return;
      }
      if (pig.name === 'taco') {
        step({ x: 0, y: 0, power: true });
        for (let i = 0; i < 150 && w.pig.hidden && near(30); i++) step({ x: 0, y: 0 });
        return;
      }
      if (pig.name === 'toto') { step({ ...inp, power: true }); return; }
    }
    step(inp);
  };
  for (let g = 0; g < 60 && w.status === 'play'; g++) {
    const pig = w.pig;
    if (pig.home) { step({ x: 0, y: 0, swap: true }); continue; }
    if (pig.carry) { walkTo(w, 96, 132, st, 120, 4, (q) => avoidPets(q).filter((b) => Math.hypot(b.x + 22 - q.pig.x, b.y + 14 - q.pig.y) > 16)); continue; }
    const it = w.items.find((i) => i.gift === pig.name && !i.taken);
    if (it) walkTo(w, it.x, it.y, st, 900, 3);
  }
}
