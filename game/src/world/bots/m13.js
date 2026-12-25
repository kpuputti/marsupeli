// Mission 13 bot: follow the path where it helps, VINGU! when Toopertti
// dives or Taika bounds close, warm up on the porch when cold, and carry the
// nose to the snowman.
import { walkTo } from '../bot.js';
import { PATH } from '../rooms/etupiha.js';

export function m13Bot(w, step) {
  const bird = w.petsOf('toopertti')[0], taika = w.petsOf('taika')[0];
  const near = (p, r) => p && Math.hypot(p.x - w.pig.x, p.y - w.pig.y) < r;
  const st = (inp) => {
    const pig = w.pig;
    const birdComing = bird && (bird.state === 'dive' || bird.state === 'peck' || (bird.state === 'home' && bird.carry)) && near(bird, 70);
    const taikaComing = taika && taika.calmT <= 0 && near(taika, 26);
    if ((birdComing || taikaComing) && pig.powerCd <= 0) { step({ ...inp, power: true }); return; }
    step(inp);
  };
  const carrot = () => w.items.find((i) => i.id === w.ms.carrot);
  // walk along the path to the point nearest the goal, then straight there
  const go = (x, y) => {
    let bi = 0;
    PATH.forEach(([px, py], i) => { if (Math.hypot(px - x, py - y) < Math.hypot(PATH[bi][0] - x, PATH[bi][1] - y)) bi = i; });
    let ci = 0;
    PATH.forEach(([px, py], i) => { if (Math.hypot(px - w.pig.x, py - w.pig.y) < Math.hypot(PATH[ci][0] - w.pig.x, PATH[ci][1] - w.pig.y)) ci = i; });
    if (Math.hypot(x - w.pig.x, y - w.pig.y) > 40 && ci !== bi) {
      const dir = bi > ci ? 1 : -1;
      for (let i = ci; i !== bi + dir; i += dir) if (walkTo(w, PATH[i][0], PATH[i][1], st, 400, 4) !== true) return;
    }
    walkTo(w, x, y, st, 300, 3);
  };
  for (let g = 0; g < 60 && w.status === 'play'; g++) {
    const pig = w.pig, c = carrot();
    if (pig.cold > 0.72) {
      go(58, 114);
      for (let i = 0; i < 400 && pig.cold > 0.05 && w.status === 'play'; i++) st({ x: 0, y: 0 });
      continue;
    }
    if (pig.carry === 'carrot') { go(70, 176); continue; }
    if (c && !c.hidden && !c.taken) { go(c.x, c.y); continue; }
    if (!w.ms.found) {
      // dig the nearest mound
      const m = w.items.filter((i) => i.dig && !i.taken).sort((a, b) => Math.hypot(a.x - pig.x, a.y - pig.y) - Math.hypot(b.x - pig.x, b.y - pig.y))[0];
      if (m) { go(m.x, m.y); for (let i = 0; i < 70 && !m.taken && w.status === 'play'; i++) st({ x: 0, y: 0 }); continue; }
    }
    for (let i = 0; i < 30; i++) st({ x: 0, y: 0 });
  }
}
