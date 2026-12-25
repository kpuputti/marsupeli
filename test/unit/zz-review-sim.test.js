import { it } from 'vitest';
import { startMission } from './helpers.js';

it('simo wander stalls', () => {
  for (const id of ['nuuskija', 'liukas', 'aarre', 'sokkelo']) {
    for (let seed = 1; seed <= 10; seed++) {
      const { w, step } = startMission(id, seed);
      const s = w.petsOf('simo')[0];
      let still = 0, maxStill = 0, at = null, lx = s.x, ly = s.y;
      for (let i = 0; i < 60 * 120 && w.status === 'play'; i++) {
        step({ x: 0, y: 0 });
        if (s.state === 'wander' && Math.hypot(s.x - lx, s.y - ly) < 0.01) { still += 1 / 60; if (still > maxStill) { maxStill = still; at = [s.x.toFixed(1), s.y.toFixed(1), s.wanderTo?.map((v) => v.toFixed(1)), w.free(...(s.wanderTo || [0, 0]), [14, 4])]; } } else still = 0;
        lx = s.x; ly = s.y;
      }
      if (maxStill > 2) console.log(id, seed, 'max wander stall s', maxStill.toFixed(1), JSON.stringify(at));
    }
  }
});
