// Mission 7 bot: fetch the nearest dandelion, carry it home around the
// other flowers and clovers, keep away from Taika (POMOTA if she comes).
import { walkTo } from '../bot.js';

export function m7Bot(w, step, { careful = true } = {}) {
  const taika = w.petsOf('taika')[0];
  const box = (i, rw = 8, rh = 5) => ({ x: i.x - rw, y: i.y - rh, w: rw * 2, h: rh * 2 });
  const avoid = (target) => (ww) => careful ? [
    ...ww.items.filter((i) => !i.taken && i !== target && (i.snack || (i.flower && (ww.pig.carry || true)))).map((i) => box(i)),
    { x: taika.x - 34, y: taika.y - 26, w: 68, h: 44 },
  ] : [];
  const st = (inp) => step({ ...inp, power: ['wake', 'approach'].includes(taika.state) && Math.hypot(taika.x - w.pig.x, taika.y - w.pig.y) < 40 && w.pig.powerCd <= 0 });
  const nest = w.zone('nest');
  for (let guard = 0; guard < 14 && w.status === 'play'; guard++) {
    if (!w.pig.carry) {
      const fl = w.items.filter((i) => i.flower && !i.taken).sort((a, b) => Math.hypot(a.x - w.pig.x, a.y - w.pig.y) - Math.hypot(b.x - w.pig.x, b.y - w.pig.y))[0];
      if (!fl) break;
      walkTo(w, fl.x, fl.y, st, 1500, 2.5, avoid(fl));
    }
    if (w.pig.carry) walkTo(w, nest.x + nest.w / 2, nest.y + nest.h / 2, st, 1500, 2.5, avoid(null));
  }
}
