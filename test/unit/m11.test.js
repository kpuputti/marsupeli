import { describe, it, expect } from 'vitest';
import { walkTo } from '../../game/src/world/bot.js';
import { m11Bot } from '../../game/src/world/bots/m11.js';
import { PIG_BOX } from '../../game/src/world/world.js';
import { overlaps, feetBox } from '../../game/src/engine/collide.js';
import { makeRng } from '../../game/src/engine/rng.js';
import { startMission } from './helpers.js';

const inSolid = (w, p) => w.solids().some((s) => overlaps(feetBox(p.x, p.y, PIG_BOX[0], PIG_BOX[1]), s));

// a kid who ignores everything: straight to the bowl and back
function sloppy11(w, step) {
  for (let g = 0; g < 12 && w.status === 'play'; g++) walkTo(w, w.pig.carry ? 22 : 86, w.pig.carry ? 224 : 141, step, 1800, 3);
}

describe('mission 11: Liukas lattia', () => {
  it('a careful bot wins with 3 hearts', () => {
    for (const seed of [1, 2, 3]) {
      const { w, step } = startMission('liukas', seed);
      m11Bot(w, step);
      expect(w.status).toBe('won');
      expect(w.result.hearts).toBe(3);
    }
  });

  it('a sloppy kid still wins, with fewer hearts', () => {
    const { w, step } = startMission('liukas');
    sloppy11(w, step);
    expect(w.status).toBe('won');
    expect(w.result.hearts).toBeGreaterThanOrEqual(1);
    expect(w.result.hearts).toBeLessThan(3);
  });

  it('you keep sliding after letting go on the tiles, but stop at once on a mat', () => {
    const { w, step } = startMission('liukas');
    w.pets.length = 0;
    w.pig.x = 92; w.pig.y = 226;
    for (let i = 0; i < 60; i++) step({ x: 0, y: -1 });
    const y0 = w.pig.y;
    for (let i = 0; i < 30; i++) step({ x: 0, y: 0 });
    expect(y0 - w.pig.y).toBeGreaterThan(8); // slid on
    expect(w.pig.sliding || w.pig.vy === 0).toBe(true);
    // the round mat: no slide
    w.pig.x = 57; w.pig.y = 192; w.pig.vx = 0; w.pig.vy = 0;
    for (let i = 0; i < 20; i++) step({ x: 1, y: 0 });
    const x0 = w.pig.x;
    step({ x: 0, y: 0 });
    expect(Math.abs(w.pig.x - x0)).toBeLessThan(0.01);
  });

  it('sliding never ends inside a solid or outside the room', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const { w, step } = startMission('liukas', seed);
      const r = makeRng(seed * 31 + 7);
      let inp = { x: 0, y: 0 }, hold = 0;
      for (let i = 0; i < 60 * 60 && w.status === 'play'; i++) {
        if (--hold <= 0) { hold = r.int(3, 70); const a = r.range(0, Math.PI * 2), m = r.pick([0, 0, 1, 1, 0.5]); inp = { x: Math.cos(a) * m, y: Math.sin(a) * m }; }
        step(inp);
        const p = w.pig, b = w.room.bounds;
        expect(inSolid(w, p)).toBe(false);
        expect(p.x).toBeGreaterThanOrEqual(b.x + PIG_BOX[0] / 2 - 0.01);
        expect(p.x).toBeLessThanOrEqual(b.x + b.w - PIG_BOX[0] / 2 + 0.01);
        expect(p.y).toBeLessThanOrEqual(b.y + b.h + 0.01);
      }
    }
  });

  it('never stuck in a corner: from anywhere a kid slid to, you can steer back out', () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const { w, step } = startMission('liukas', seed);
      w.pets.length = 0;
      const r = makeRng(seed * 13 + 1);
      for (let round = 0; round < 8; round++) {
        // slide hard into some direction (a corner, a wall, the tub)
        const a = r.range(0, Math.PI * 2);
        for (let i = 0; i < 90; i++) step({ x: Math.cos(a), y: Math.sin(a) });
        // then head for the middle mat
        expect(walkTo(w, 57, 189, step, 900, 4), `seed ${seed} round ${round} from ${w.pig.x.toFixed(0)},${w.pig.y.toFixed(0)}`).toBe(true);
      }
    }
  });

  it('loose slices fill MAHA; too many give a stomach ache', () => {
    const { w, step } = startMission('liukas');
    w.pets.length = 0;
    const slices = w.items.filter((i) => i.snack).slice(0, 3);
    for (const s of slices) { w.pig.x = s.x; w.pig.y = s.y; w.pig.vx = 0; w.pig.vy = 0; step({ x: 0, y: 0 }); }
    expect(w.stats.eaten).toBe(3);
    expect(w.pig.ache).toBeTruthy();
  });

  it('the bowl and the basket can be reached from the door', () => {
    const { w } = startMission('liukas');
    expect(w.path({ x: 98, y: 244 }, [86, 141])).toBeTruthy();
    expect(w.path({ x: 86, y: 141 }, [22, 224])).toBeTruthy();
  });
});
