import { describe, it, expect } from 'vitest';
import { walkTo, wait } from '../../game/src/world/bot.js';
import { m12Bot } from '../../game/src/world/bots/m12.js';
import { ornamentSpots, lurkSpots } from '../../game/src/world/rooms/ullakko.js';
import { startMission } from './helpers.js';

function sloppy12(w, step) {
  for (let g = 0; g < 30 && w.status === 'play'; g++) {
    const left = w.items.filter((i) => i.orn && !i.taken);
    if (!left.length) { walkTo(w, 60, 240, step, 900, 3); continue; }
    walkTo(w, left[0].x, left[0].y, step, 600, 2);
  }
}

describe('mission 12: Ullakon aarre', () => {
  it('a careful bot wins with 3 hearts with every guinea pig', () => {
    for (const pig of ['toto', 'chico', 'taco']) {
      for (const seed of [1, 2, 3]) {
        const { w, step } = startMission('aarre', seed, pig);
        m12Bot(w, step);
        expect(w.status, `${pig} ${seed}`).toBe('won');
        expect(w.result.hearts, `${pig} ${seed}`).toBe(3);
      }
    }
  });

  it('a sloppy kid who walks past the boxes gets pounced, but still wins', () => {
    for (const seed of [1, 2, 3]) {
      const { w, step } = startMission('aarre', seed);
      sloppy12(w, step);
      expect(w.status).toBe('won');
      expect(w.stats.caught).toBeGreaterThan(0);
      expect(w.result.hearts).toBeGreaterThanOrEqual(1);
      expect(w.result.hearts).toBeLessThan(3);
    }
  });

  it('a rustling box: back off in time and Pilli only peeks, then sneaks to another box', () => {
    const { w, step } = startMission('aarre');
    w.pets = w.pets.filter((p) => p.kind === 'pilli');
    const p = w.pets[0];
    wait(w, 90, step);
    w.pig.x = p.x - 30; w.pig.y = p.y + 4;
    step({ x: 0.3, y: 0 });
    for (let i = 0; i < 60 && p.state !== 'rustle'; i++) step({ x: 0.3, y: 0 });
    expect(p.state).toBe('rustle');
    for (let i = 0; i < 40; i++) step({ x: -1, y: 0 });
    expect(['peek', 'idle', 'toBox']).toContain(p.state);
    expect(w.stats.caught).toBe(0);
    const box = p.box;
    for (let i = 0; i < 300 && p.state !== 'lurk'; i++) step({ x: 0, y: 0 });
    expect(p.state).toBe('lurk');
    expect(p.box).not.toBe(box);
  });

  it('staying close to a rustling box: she leaps out, and the last ornament drops nearby', () => {
    const { w, step } = startMission('aarre');
    w.pets = w.pets.filter((p) => p.kind === 'pilli');
    const p = w.pets[0];
    const orn = w.items.find((i) => i.orn);
    w.pig.x = orn.x; w.pig.y = orn.y;
    step({ x: 0, y: 0 });
    expect(w.ms.got.length).toBe(1);
    wait(w, 90, step);
    w.pig.x = p.x - 14; w.pig.y = p.y + 2;
    for (let i = 0; i < 120 && w.stats.caught === 0; i++) step({ x: 0, y: 0 });
    expect(w.stats.caught).toBe(1);
    expect(w.ms.got.length).toBe(0);
    expect(orn.taken).toBe(false);
    expect(w.free(orn.x, orn.y)).toBe(true);
  });

  it('every ornament spot and box can be reached from the hatch', () => {
    const { w } = startMission('aarre');
    for (const s of [...ornamentSpots, ...lurkSpots]) {
      expect(w.free(s[0], s[1]), `${s}`).toBe(true);
      expect(w.path({ x: 60, y: 242 }, s), `${s}`).toBeTruthy();
    }
  });
});
