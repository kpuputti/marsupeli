// Mission 10 bot: fetch the hay cubes, and hide (box, under the desk, or flat
// in the open) when Simo comes for you, so he goes to sniff Pulla instead.
import { walkTo } from '../bot.js';

export function m10Bot(w, step) {
  const simo = w.petsOf('simo')[0];
  const d = () => Math.hypot(simo.x - w.pig.x, simo.y - w.pig.y);
  const coming = () => (simo.state === 'seek' && simo.target === w.pig && d() < 64) || (simo.state === 'shy' && simo.shyT < 1.2 && d() < 34);
  const safe = () => (simo.state === 'shy' && simo.shyT > 1.5) || (simo.target && simo.target !== w.pig) || (simo.memory[`pig:${w.pig.name}`] !== undefined && w.t - simo.memory[`pig:${w.pig.name}`] < 6) || w.t < simo.freezeAt;
  // hide where we stand if it's a spot, or run to the nearest spot first
  const hide = () => {
    if (!w.hideAt(w.pig)) {
      const spots = w.room.hides.map((h) => h.kind === 'box' ? [h.x + h.w / 2, h.y + h.h - 3] : [h.x + h.w / 2, h.y + h.h - 2]);
      spots.sort((a, b) => Math.hypot(a[0] - w.pig.x, a[1] - w.pig.y) - Math.hypot(b[0] - w.pig.x, b[1] - w.pig.y));
      // close to a spot: get in; otherwise just lie flat where we are ("olen matto")
      if (Math.hypot(spots[0][0] - w.pig.x, spots[0][1] - w.pig.y) < 22) walkTo(w, spots[0][0], spots[0][1], step, 40, 3);
    }
    if (!w.pig.hidden) step({ x: 0, y: 0, power: true });
    for (let i = 0; i < 600 && w.status === 'play' && w.pig.hidden && !safe(); i++) step({ x: 0, y: 0 });
    for (let i = 0; i < 20; i++) step({ x: 0, y: 0 });
  };
  const go = (x, y) => {
    for (let i = 0; i < 1500 && w.status === 'play'; i++) {
      if (coming() && !w.pig.freeze) { hide(); continue; }
      const r = walkTo(w, x, y, step, 6, 3);
      if (r === true) return true;
    }
    return false;
  };
  for (let g = 0; g < 20 && w.status === 'play'; g++) {
    if (w.pig.carry) { go(58, 244); continue; }
    const c = w.items.filter((i) => i.kind === 'hayCube' && !i.taken && !i.stashed)[0];
    if (!c) break;
    go(c.x, c.y);
  }
  for (let i = 0; i < 600 && w.status === 'play'; i++) step({ x: 0, y: 0 });
}
