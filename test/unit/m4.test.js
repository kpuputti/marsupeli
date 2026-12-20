import { describe, it, expect } from 'vitest';
import { walkTo, wait } from '../../game/src/world/bot.js';
import { startMission } from './helpers.js';

export function m4Bot(w, rawStep) {
  const n = () => w.petsOf('nose')[0];
  const step = (inp) => rawStep({ ...inp, power: n().state === 'in' && n().depth > 12 && w.pig.powerCd <= 0 });
  while (w.ms.found.length < 2) {
    const left = w.items.filter((i) => i.bunny && !i.taken).sort((a, b) => Math.hypot(a.x - w.pig.x, a.y - w.pig.y) - Math.hypot(b.x - w.pig.x, b.y - w.pig.y));
    if (!left.length) break;
    walkTo(w, left[0].x, left[0].y, step);
  }
  return walkTo(w, 12, 168, step);
}

describe('mission 4: Sohvan alla', () => {
  for (const seed of [1, 2, 3]) {
    it(`a bot finds the coin and the sock and gets out (seed ${seed})`, () => {
      const { w, step } = startMission('sohvanalla', seed);
      expect(m4Bot(w, step)).toBe('ended');
      expect(w.status).toBe('won');
      expect(w.stats.licked).toBe(0);
      expect(w.result.hearts).toBe(3);
    });
  }

  it("Taika's nose licks a guinea pig near the front edge", () => {
    const { w, step } = startMission('sohvanalla');
    w.pig.x = 60; w.pig.y = 220;
    wait(w, 60 * 12, step);
    expect(w.stats.licked).toBeGreaterThan(0);
    expect(w.pig.wet).toBeGreaterThanOrEqual(0);
  });

  it('a wet guinea pig is slow', () => {
    const { w, step } = startMission('sohvanalla');
    w.pig.x = 30; w.pig.y = 130; w.pig.wet = 3;
    for (let i = 0; i < 60; i++) step({ x: 1, y: 0 });
    expect(w.pig.x - 30).toBeLessThan(44 * 0.5 + 1);
  });

  it('VINGU! sends the nose away', () => {
    const { w, step } = startMission('sohvanalla');
    const n = w.petsOf('nose')[0];
    w.pig.x = 60; w.pig.y = 200;
    while (n.state !== 'in') step({ x: 0, y: 0 });
    wait(w, 30, step);
    step({ x: 0, y: 0, power: true });
    expect(n.state).toBe('away');
    expect(n.awayT).toBeGreaterThan(5);
  });
});
