import { describe, it, expect } from 'vitest';
import { walkTo, wait } from '../../game/src/world/bot.js';
import { m10Bot } from '../../game/src/world/bots/m10.js';
import { startMission } from './helpers.js';

// a kid who ignores Simo: straight to the cubes and back
function sloppy10(w, step) {
  for (let g = 0; g < 30 && w.status === 'play'; g++) {
    if (w.pig.carry) { walkTo(w, 58, 244, step, 900, 3); continue; }
    const c = w.items.filter((i) => i.kind === 'hayCube' && !i.taken && !i.stashed)[0];
    if (!c) break;
    walkTo(w, c.x, c.y, step, 900, 2);
  }
}

describe('mission 10: Nuuskija', () => {
  it('a bot that hides from Simo wins with 3 hearts', () => {
    for (const seed of [1, 2, 3]) {
      const { w, step } = startMission('nuuskija', seed);
      m10Bot(w, step);
      expect(w.status).toBe('won');
      expect(w.result.hearts).toBe(3);
    }
  });

  it('a sloppy kid who ignores Simo still finishes, but gets sniffed', () => {
    for (const seed of [1, 2]) {
      const { w, step } = startMission('nuuskija', seed);
      sloppy10(w, step);
      expect(w.status).toBe('won');
      expect(w.stats.sniffed).toBeGreaterThan(0);
      expect(w.result.hearts).toBeLessThan(3);
    }
  });

  it('hiding in the box makes Simo lose interest, and he goes to Pulla, who hisses', () => {
    const { w, step } = startMission('nuuskija');
    const s = w.petsOf('simo')[0];
    w.pig.x = 100; w.pig.y = 214;
    step({ x: 0, y: 0, power: true });
    expect(w.pig.hidden).toBe('box');
    const evs = [];
    for (let i = 0; i < 600 && s.state !== 'shy'; i++) { step({ x: 0, y: 0 }); evs.push(...w.events.map((e) => e.type)); }
    expect(evs).toContain('pullaHiss');
    expect(s.state).toBe('shy');
    expect(w.stats.sniffed || 0).toBe(0);
  });

  it('carrying: a cube at a time, delivered on the door mat', () => {
    const { w, step } = startMission('nuuskija');
    const c = w.items.find((i) => i.kind === 'hayCube');
    w.pig.x = c.x; w.pig.y = c.y;
    w.petsOf('simo')[0].state = 'shy'; w.petsOf('simo')[0].shyT = 99;
    step({ x: 0, y: 0 });
    expect(w.pig.carry).toBe('hayCube');
    w.pig.x = 58; w.pig.y = 244;
    step({ x: 0, y: 0 });
    expect(w.ms.got).toBe(1);
    wait(w, 2, step);
  });

  it('every cube can be reached from the door', () => {
    const { w } = startMission('nuuskija');
    for (const c of w.items.filter((i) => i.kind === 'hayCube')) {
      expect(w.free(c.x, c.y)).toBe(true);
      expect(w.path({ x: 58, y: 244 }, [c.x, c.y])).toBeTruthy();
    }
  });
});
