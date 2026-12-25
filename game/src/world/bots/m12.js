// Mission 12 bot: fetch the nearest ornament, keep away from the box Pilli
// lurks in, back off when a box rustles, and scare Simo off when he comes.
import { walkTo } from '../bot.js';

export function m12Bot(w, step) {
  const pilli = w.petsOf('pilli')[0], simo = w.petsOf('simo')[0];
  const dist = (p) => Math.hypot(p.x - w.pig.x, p.y - w.pig.y);
  const st = (inp) => {
    const pig = w.pig;
    // a rustling box close by: step straight away from it
    if (pilli.state === 'rustle' && dist(pilli) < pilli.leapR + 8) {
      const dx = pig.x - pilli.x, dy = pig.y - pilli.y, d = Math.hypot(dx, dy) || 1;
      step({ x: dx / d, y: dy / d });
      return;
    }
    if (simo && simo.state === 'seek' && simo.target === pig && dist(simo) < 30 && pig.powerCd <= 0 && !pig.freeze && pig.name !== 'taco') {
      step({ x: 0, y: 0, power: true });
      return;
    }
    step(inp);
  };
  const avoid = () => (pilli.lurking ? [{ x: pilli.x - 18, y: pilli.y - 14, w: 36, h: 24 }] : []);
  for (let g = 0; g < 40 && w.status === 'play'; g++) {
    const left = w.items.filter((i) => i.orn && !i.taken).sort((a, b) => Math.hypot(a.x - w.pig.x, a.y - w.pig.y) - Math.hypot(b.x - w.pig.x, b.y - w.pig.y));
    if (!left.length) { walkTo(w, 60, 240, st, 900, 3, avoid); continue; }
    walkTo(w, left[0].x, left[0].y, st, 240, 2, avoid);
  }
}
