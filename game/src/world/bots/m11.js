// Mission 11 bot: slide carefully around the loose slices, and stare (POMOTA)
// at Taika or Simo when they come close.
import { walkTo, avoidSnacks } from '../bot.js';

export function m11Bot(w, step) {
  const taika = w.petsOf('taika')[0], simo = w.petsOf('simo')[0];
  const near = (p, r) => Math.hypot(p.x - w.pig.x, p.y - w.pig.y) < r;
  const danger = () => {
    if (taika && (taika.state === 'wake' || taika.state === 'approach') && near(taika, 40)) return taika;
    if (simo && simo.state === 'seek' && simo.target === w.pig && near(simo, 34)) return simo;
    return null;
  };
  const st = (inp) => {
    const p = danger();
    if (p && w.pig.powerCd <= 0 && !w.pig.freeze) {
      const dx = p.x - w.pig.x, dy = p.y - 4 - (w.pig.y - 4), d = Math.hypot(dx, dy) || 1;
      step({ x: (dx / d) * 0.2, y: (dy / d) * 0.2 });
      step({ x: 0, y: 0, power: true });
      return;
    }
    step(inp);
  };
  const avoid = (q) => avoidSnacks(q).map((b) => ({ x: b.x + 2, y: b.y + 1, w: b.w - 4, h: b.h - 2 }));
  for (let g = 0; g < 12 && w.status === 'play'; g++) {
    if (w.pig.carry) walkTo(w, 22, 224, st, 1800, 3, avoid);
    else walkTo(w, 86, 141, st, 1800, 3, avoid);
  }
}
