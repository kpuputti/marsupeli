// Mission 9 bot: wait somewhere safe, call Toopertti to a window (VINGU!),
// and grab seeds while Pilli is at the glass.
import { walkTo } from '../bot.js';

export function m9Bot(w, step) {
  const pilli = w.petsOf('pilli')[0];
  const safe = [14, 240];
  const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const avoid = (ww) => ww.pets.filter((q) => q.kind === 'pilli' && !q.lure).map((q) => ({ x: q.x - 22, y: q.y - 14, w: 44, h: 28 }));
  const busy = () => !!pilli.lure;
  for (let guard = 0; guard < 200 && w.status === 'play'; guard++) {
    if (w.pig.carry) { walkTo(w, 20, 234, step, 1200, 3, avoid); continue; }
    if (busy()) {
      const left = w.items.filter((i) => i.kind === 'seed' && !i.taken && !i.stashed).sort((a, b) => near(a, w.pig) - near(b, w.pig));
      if (!left.length) continue;
      const s = left[0];
      // go while she is busy; give up and run when she comes back
      for (let i = 0; i < 600 && w.status === 'play' && !s.taken; i++) {
        if (!busy() && near(pilli, w.pig) < 52) break;
        if (walkTo(w, s.x, s.y, step, 4, 2, avoid) === true) step({ x: 0, y: 0 });
      }
      continue;
    }
    // safe spot, then call Toopertti
    walkTo(w, safe[0], safe[1], step, 900, 3, avoid);
    for (let i = 0; i < 30; i++) step({ x: 0, y: 0 });
    if (!busy()) step({ x: 0, y: 0, power: true });
    for (let i = 0; i < 360 && !pilli.lure && w.status === 'play'; i++) step({ x: 0, y: 0 });
  }
  for (let i = 0; i < 600 && w.status === 'play'; i++) step({ x: 0, y: 0 });
}
