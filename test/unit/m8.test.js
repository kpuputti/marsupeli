import { describe, it, expect } from 'vitest';
import { walkTo, wait } from '../../game/src/world/bot.js';
import { m8Bot } from '../../game/src/world/bots/m8.js';
import { startMission } from './helpers.js';

describe('mission 8: Kotiin ennen lapsia', () => {
  it('a bot brings all three pigs home before the kids arrive', () => {
    const { w, step } = startMission('kotiin');
    m8Bot(w, step);
    expect(w.status).toBe('won');
    expect(w.ms.homeOrder.sort()).toEqual(['chico', 'taco', 'toto']);
    expect(w.result.hearts).toBeGreaterThanOrEqual(2);
  });

  it('starts with Chico and VAIHDA switches pigs', () => {
    const { w, step } = startMission('kotiin');
    expect(w.pig.name).toBe('chico');
    step({ x: 0, y: 0, swap: true });
    expect(w.pig.name).toBe('taco');
    step({ x: 0, y: 0, swap: true });
    expect(w.pig.name).toBe('toto');
  });

  it('Tikva helps by herding a pig she sees to the cage', () => {
    const { w, step } = startMission('kotiin');
    for (let i = 0; i < 600 && !w.pigs.find((p) => p.name === 'chico').home; i++) step({ x: 0, y: 0 });
    expect(w.pigs.find((p) => p.name === 'chico').home).toBe(true);
    expect(w.stats.caught).toBe(0);
    // the game switched to the next pig by itself
    wait(w, 60, step);
    expect(w.pig.name).not.toBe('chico');
  });

  it('time running out loses the mission', () => {
    const { w, step } = startMission('kotiin');
    w.pig.x = 100; w.pig.y = 240; // out of Tikva's sight
    for (let i = 0; i < 121 * 60 && w.status === 'play'; i++) step({ x: 0, y: 0 });
    expect(w.status).toBe('lost');
    expect(w.result.reason).toContain('Lapset');
  });

  it("Chico's POMOTA moves Pulla out of the middle gap", () => {
    const { w, step } = startMission('kotiin');
    const pulla = w.petsOf('pulla')[0];
    w.petsOf('tikva')[0].sight = 0;
    walkTo(w, 63, 180, step, 600);
    step({ x: 0, y: 0.3 }); step({ x: 0, y: 0, power: true });
    wait(w, 240, step);
    expect(pulla.x).toBeLessThan(40);
  });
});
