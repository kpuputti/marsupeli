// Mission 8 bot: bring each pig home in turn, scaring off cats with the
// pig's power, and keeping away from the pets.
import { walkTo } from '../bot.js';

export function m8Bot(w, step) {
  const z = w.zone('cage');
  const pets = (kind) => w.petsOf(kind)[0];
  const near = (p, r) => p && Math.hypot(p.x - w.pig.x, p.y - w.pig.y) < r;
  const avoid = (ww) => ww.pets.filter((p) => p.kind !== 'tikva' && !(p.kind === 'pulla')).map((p) => ({ x: p.x - 20, y: p.y - 12, w: 40, h: 20 }));
  const st = (inp) => {
    const pilli = pets('pilli'), taika = pets('taika');
    const danger = (pilli.state === 'chase' && near(pilli, 26)) || (['wake', 'approach'].includes(taika.state) && near(taika, 36));
    step({ ...inp, power: w.pig.name !== 'taco' && danger && w.pig.powerCd <= 0 });
  };
  for (let round = 0; round < 6 && w.status === 'play'; round++) {
    for (let i = 0; i < 120 && w.pig.home && w.status === 'play'; i++) step({ x: 0, y: 0 });
    if (w.status !== 'play') break;
    walkTo(w, z.x + z.w / 2 - 2, z.y + z.h / 2, st, 2400, 3, avoid);
  }
}
