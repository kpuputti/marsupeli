import { describe, it, expect } from 'vitest';
import { wait } from '../../game/src/world/bot.js';
import { m6Bot } from '../../game/src/world/bots/m6.js';
import { startMission } from './helpers.js';

describe('mission 6: Pillin leikkitunti', () => {
  for (const pig of ['toto', 'chico', 'taco']) {
    it(`a bot leads Pilli to three yarn balls with ${pig}`, () => {
      const { w, step } = startMission('leikkitunti', 1, pig);
      m6Bot(w, step);
      expect(w.status).toBe('won');
      expect(w.ms.played.length).toBe(3);
      expect(w.petsOf('pilli')[0].state).toBe('sleep');
      expect(w.result.hearts).toBeGreaterThanOrEqual(2);
    });
  }

  it('no yarn ball starts within Pilli\'s reach (each one needs luring)', () => {
    const { w } = startMission('leikkitunti');
    const p = w.petsOf('pilli')[0];
    for (const y of w.items.filter((i) => i.yarnBall)) expect(Math.hypot(y.x - p.x, y.y - p.y)).toBeGreaterThan(p.yarnReach + 8);
  });

  it('walking into a yarn ball nudges it', () => {
    const { w, step } = startMission('leikkitunti');
    const y = w.items.find((i) => i.yarnBall && i.kind === 'yarnYellow');
    w.pig.x = y.x + 14; w.pig.y = y.y;
    for (let i = 0; i < 30; i++) step({ x: -1, y: 0 });
    expect(y.x).toBeLessThan(26);
  });

  it('Pilli plays with the same yarn ball only once', () => {
    const { w, step } = startMission('leikkitunti');
    const p = w.petsOf('pilli')[0];
    w.ms.played.push(w.items.find((i) => i.kind === 'yarnBlue').id);
    wait(w, 2, step);
    expect(w.items.find((i) => i.id === p.yarn).kind).not.toBe('yarnBlue');
  });
});
