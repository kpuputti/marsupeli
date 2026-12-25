// Mission 14 bot: walk the maze to the sack and back. Hide when Taika wakes
// or Simo comes; drop a papana when Tikva notices you.
import { walkTo } from '../bot.js';

export function m14Bot(w, step) {
  const tikva = w.petsOf('tikva')[0], taika = w.petsOf('taika')[0], simo = w.petsOf('simo')[0];
  const d = (p) => Math.hypot(p.x - w.pig.x, p.y - w.pig.y);
  let papT = 0;
  const hideUntil = (done) => {
    if (!w.pig.hidden) step({ x: 0, y: 0, power: true });
    for (let i = 0; i < 170 && w.status === 'play' && w.pig.hidden && !done(); i++) step({ x: 0, y: 0 });
  };
  const st = (inp) => {
    const pig = w.pig;
    papT -= 1 / 60;
    if (pig.herd || pig.stun > 0 || pig.freeze > 0) { step(inp); return; }
    if (!(taika.busy > 0) && (taika.state === 'wake' || taika.state === 'approach') && d(taika) < 44) {
      hideUntil(() => taika.state === 'sleep' || taika.state === 'return' || taika.busy > 0);
      return;
    }
    if (simo.state === 'seek' && simo.target === pig && d(simo) < 40) {
      hideUntil(() => simo.state === 'shy' || simo.target !== pig || simo.state === 'sniff');
      return;
    }
    if (!(tikva.busy > 0) && (tikva.state === 'patrol' || tikva.state === 'alert') && tikva.alarm > 0.1 && d(tikva) < 52 && papT <= 0) {
      papT = 2;
      step({ ...inp, papana: true });
      return;
    }
    step(inp);
  };
  for (let g = 0; g < 40 && w.status === 'play'; g++) {
    const sack = w.items.find((i) => i.id === w.ms.sack);
    if (w.pig.carry === 'bag') walkTo(w, 18, 330, st, 900, 3);
    else if (sack && !sack.taken) walkTo(w, sack.x, sack.y, st, 900, 3);
  }
}
