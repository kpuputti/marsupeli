import { describe, it, expect } from 'vitest';
import { walkTo } from '../../game/src/world/bot.js';
import { m7Bot } from '../../game/src/world/bots/m7.js';
import { startMission } from './helpers.js';

describe('mission 7: Voikukkajahti', () => {
  for (const seed of [1, 2, 3]) {
    it(`a careful bot carries 5 dandelions home for 3 hearts (seed ${seed})`, () => {
      const { w, step } = startMission('voikukkajahti', seed);
      m7Bot(w, step);
      expect(w.status).toBe('won');
      expect(w.ms.delivered).toBe(5);
      expect(w.result.hearts).toBe(3);
    });
  }

  it('a regrown dandelion never lands on top of another one', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const { w, step } = startMission('voikukkajahti', seed);
      const flowers = w.items.filter((i) => i.flower);
      flowers.slice(0, 4).forEach((f) => { f.taken = true; });
      flowers[4].taken = true; w.pig.carry = 'dandelion';
      w.pig.x = 60; w.pig.y = 132;
      step({ x: 0, y: 0 });
      const left = w.items.filter((i) => i.flower && !i.taken);
      for (const a of left) for (const b of left) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(12);
    }
  });

  it('walking over a dandelion while carrying one eats it', () => {
    const { w, step } = startMission('voikukkajahti');
    const [a, b] = w.items.filter((i) => i.flower && i.y > 170 && i.y < 220 && i.x > 40);
    w.pig.x = a.x; w.pig.y = a.y; step({ x: 0, y: 0 });
    expect(w.pig.carry).toBe('dandelion');
    w.pig.x = b.x; w.pig.y = b.y; step({ x: 0, y: 0 });
    expect(b.taken).toBe(true);
    expect(w.pig.stomach).toBeCloseTo(0.35, 2);
    expect(w.pig.carry).toBe('dandelion');
  });

  it('new dandelions appear when too many were eaten', () => {
    const { w, step } = startMission('voikukkajahti');
    w.pig.carry = 'dandelion';
    const fl = w.items.filter((i) => i.flower);
    for (const f of fl.slice(0, 4)) { f.taken = true; }
    step({ x: 0, y: 0 });
    expect(w.items.filter((i) => i.flower && !i.taken).length + 1).toBeGreaterThanOrEqual(5);
  });

  it('Taika wakes up and licks a pig that comes close, POMOTA makes her back off', () => {
    const { w, step } = startMission('voikukkajahti');
    const t = w.petsOf('taika')[0];
    walkTo(w, 60, 200, step, 600);
    for (let i = 0; i < 300 && w.stats.licked === 0; i++) step({ x: 0, y: 0 });
    expect(w.stats.licked).toBe(1);
    expect(w.pig.wet).toBeGreaterThan(0);
    const { w: w2, step: s2 } = startMission('voikukkajahti');
    const t2 = w2.petsOf('taika')[0];
    walkTo(w2, 62, 200, s2, 600);
    for (let i = 0; i < 120 && t2.state !== 'approach'; i++) s2({ x: 0, y: 0 });
    s2({ x: -0.2, y: 0 }); s2({ x: 0, y: 0, power: true });
    expect(t2.state).toBe('backoff');
    void t;
  });
});
