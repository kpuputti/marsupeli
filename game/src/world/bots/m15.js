// Mission 15 bot: stand at a carrot and pull while Tikva looks away (a knock,
// or a POMOTA when she notices), then hurry the carrot to the basket.
import { walkTo } from '../bot.js';

export function m15Bot(w, step) {
  const tk = w.petsOf('tikva')[0];
  const d = () => Math.hypot(tk.x - w.pig.x, tk.y - w.pig.y);
  const threat = () => !tk.lure && tk.state !== 'backoff' && tk.state !== 'rest' && (tk.alarm > 0.25 || tk.state === 'herd') && d() < 60;
  const stare = () => {
    const dx = tk.x - w.pig.x, dy = tk.y - 4 - (w.pig.y - 4), m = Math.hypot(dx, dy) || 1;
    step({ x: (dx / m) * 0.2, y: (dy / m) * 0.2 });
    step({ x: 0, y: 0, power: true });
  };
  const st = (inp) => {
    if (threat() && w.pig.powerCd <= 0 && !w.pig.herd) { stare(); return; }
    step(inp);
  };
  for (let g = 0; g < 80 && w.status === 'play'; g++) {
    const pig = w.pig;
    if (pig.herd) { step({ x: 0, y: 0 }); continue; }
    if (pig.carry === 'carrot') { walkTo(w, 22, 204, st, 900, 3); continue; }
    const spots = w.items.filter((i) => i.pull && !i.taken).sort((a, b) => Math.hypot(a.sx - pig.x, a.sy - pig.y) - Math.hypot(b.sx - pig.x, b.sy - pig.y));
    if (!spots.length) break;
    const s = spots[0];
    if (walkTo(w, s.sx, s.sy, st, 900, 1.5) !== true) continue;
    // pull; a POMOTA in between restarts the pull, so only when needed
    for (let i = 0; i < 600 && w.status === 'play' && !pig.carry && !pig.herd; i++) {
      if (threat() && pig.powerCd <= 0) { stare(); walkTo(w, s.sx, s.sy, step, 60, 1.5); continue; }
      step({ x: 0, y: 0 });
    }
  }
}
