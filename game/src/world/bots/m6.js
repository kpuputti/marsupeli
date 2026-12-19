// Mission 6 bot (tests and the debug hook): lure Pilli, then run past the
// next yarn ball so she chases right into it.
import { walkTo } from '../bot.js';

export function m6Bot(w, step) {
  const p = w.petsOf('pilli')[0];
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const clampPt = (x, y) => [Math.max(12, Math.min(108, x)), Math.max(160, Math.min(262, y))];
  const around = (ww) => [
    ...ww.pets.filter((q) => q.kind === 'pilli').map((q) => ({ x: q.x - 16, y: q.y - 10, w: 32, h: 20 })),
    ...ww.items.filter((i) => i.yarnBall).map((i) => ({ x: i.x - 9, y: i.y - 6, w: 18, h: 12 })),
  ];
  const dodge = () => { const fx = w.pig.x - p.x, fy = w.pig.y - p.y, fd = Math.hypot(fx, fy) || 1; step({ x: fx / fd, y: fy / fd }); };
  for (let guard = 0; guard < 24 && w.status === 'play' && !w.ms.sleepy; guard++) {
    const y = w.items.find((i) => i.id === p.yarn);
    if (!y) break;
    // 1. stand on the far side of the yarn ball, at most ~36 px from Pilli
    const ax = y.x - p.x, ay = y.y - p.y, d = Math.hypot(ax, ay) || 1;
    const back = Math.min(16, Math.max(6, 36 - d));
    const lure = d < 30 ? clampPt(y.x + (ax / d) * back, y.y + (ay / d) * back) : clampPt(p.x + (ax / d) * 32, p.y + (ay / d) * 32);
    walkTo(w, lure[0], lure[1], step, 900, 4, around);
    // 2. wiggle until she chases
    for (let i = 0; i < 200 && p.state !== 'chase' && p.state !== 'play'; i++) step({ x: i % 16 < 8 ? 0.4 : -0.4, y: 0 });
    // 3. if the yarn ball is not between us, run so it is: to its far side
    if (p.state === 'chase' && d >= 30) {
      // she goes for whichever ball is nearest to her, so aim at her current one
      let tgt = null, far = null;
      for (let i = 0; i < 400 && p.state === 'chase'; i++) {
        if (dist(p, w.pig) < 12) { dodge(); continue; }
        const cur = w.items.find((it) => it.id === p.yarn);
        if (!cur) break;
        if (cur !== tgt) {
          tgt = cur;
          const bx = cur.x - w.pig.x, by = cur.y - w.pig.y, bd = Math.hypot(bx, by) || 1;
          far = clampPt(cur.x + (bx / bd) * 18, cur.y + (by / bd) * 14);
        }
        const r = walkTo(w, far[0], far[1], step, 6, 3, around);
        if (r === true) step({ x: 0, y: 0 });
      }
    }
    for (let i = 0; i < 240 && p.state === 'chase'; i++) { if (dist(p, w.pig) < 12) dodge(); else step({ x: 0, y: 0 }); }
    for (let i = 0; i < 400 && p.state === 'play'; i++) step({ x: 0, y: 0 });
  }
  for (let i = 0; i < 1500 && w.status === 'play'; i++) step({ x: 0, y: 0 });
}
