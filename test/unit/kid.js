// A "careful kid": runs a mission bot's plan, but with human slips. The stick
// wobbles and isn't pushed all the way, the kid sometimes stops to look
// around (the world keeps going), and buttons come a moment late.
import { makeRng } from '../../game/src/engine/rng.js';

export function kidStep(step, seed = 1) {
  const r = makeRng(seed * 7919 + 17);
  let wob = 0, wobT = 0;
  const still = (n) => { for (let i = 0; i < n; i++) step({ x: 0, y: 0 }); };
  return (inp = {}) => {
    if (r.range(0, 1) < 0.004) still(r.int(20, 70)); // looks around
    if (inp.power || inp.papana || inp.swap) still(r.int(6, 18)); // reaction time
    if (--wobT <= 0) { wobT = r.int(15, 45); wob = r.range(-0.4, 0.4); }
    const c = Math.cos(wob), s = Math.sin(wob), k = 0.85;
    const x = inp.x || 0, y = inp.y || 0;
    step({ ...inp, x: (x * c - y * s) * k, y: (x * s + y * c) * k });
  };
}
