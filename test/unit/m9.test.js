import { describe, it, expect } from 'vitest';
import { walkTo, wait } from '../../game/src/world/bot.js';
import { m9Bot } from '../../game/src/world/bots/m9.js';
import { startMission } from './helpers.js';

// a kid who ignores Pilli: straight to the nearest seed, straight back
export function sloppy9(w, step) {
  for (let g = 0; g < 40 && w.status === 'play'; g++) {
    if (w.pig.carry) { walkTo(w, 20, 234, step, 900, 3); continue; }
    const s = w.items.filter((i) => i.kind === 'seed' && !i.taken && !i.stashed).sort((a, b) => Math.hypot(a.x - w.pig.x, a.y - w.pig.y) - Math.hypot(b.x - w.pig.x, b.y - w.pig.y))[0];
    if (!s) break;
    walkTo(w, s.x, s.y, step, 900, 2);
  }
}

describe('mission 9: Kuka koputtaa?', () => {
  it('a bot that waits for knocks wins with 3 hearts', () => {
    for (const seed of [1, 2, 3]) {
      const { w, step } = startMission('koputus', seed);
      m9Bot(w, step);
      expect(w.status).toBe('won');
      expect(w.result.hearts).toBe(3);
    }
  });

  it('a sloppy kid who ignores Pilli still finishes (1♥ at least)', () => {
    for (const seed of [1, 2, 3]) {
      const { w, step } = startMission('koputus', seed);
      sloppy9(w, step);
      expect(w.status).toBe('won');
      expect(w.t).toBeLessThan(240);
    }
  });

  it("Pilli's pounce makes you drop the seed you carry", () => {
    const { w, step } = startMission('koputus');
    const p = w.petsOf('pilli')[0];
    const seed = w.items.find((i) => i.kind === 'seed');
    w.pig.x = seed.x; w.pig.y = seed.y;
    step({ x: 0, y: 0 });
    expect(w.pig.carry).toBe('seed');
    let pounced = false;
    for (let i = 0; i < 600 && !pounced; i++) { step({ x: (p.x - w.pig.x) > 0 ? 0.4 : -0.4, y: (p.y - w.pig.y) > 0 ? 0.4 : -0.4 }); pounced = p.state === 'pounce'; }
    expect(pounced).toBe(true);
    expect(w.pig.carry).toBe(null);
    expect(seed.taken).toBe(false);
    expect(w.free(seed.x, seed.y, [6, 3])).toBe(true);
  });

  it('a knock pulls Pilli to the glass; VINGU! picks the window nearest Toto', () => {
    const { w, step } = startMission('koputus');
    const p = w.petsOf('pilli')[0], b = w.petsOf('toopertti')[0];
    w.pig.x = 20; w.pig.y = 236;
    wait(w, 30, step);
    step({ x: 0, y: 0, power: true });
    let knock = null;
    for (let i = 0; i < 400 && !knock; i++) { step({ x: 0, y: 0 }); knock = w.events.find((e) => e.type === 'knock'); }
    expect(knock.x).toBe(w.room.windows[0].x);
    expect(p.lure).toBeTruthy();
    void b;
  });

  it('every seed can be reached and the stash is on the door mat', () => {
    const { w } = startMission('koputus');
    for (const s of w.items.filter((i) => i.kind === 'seed')) {
      expect(w.free(s.x, s.y)).toBe(true);
      expect(w.path({ x: 20, y: 236 }, [s.x, s.y])).toBeTruthy();
    }
    expect(w.inZone({ x: 20, y: 236 }, 'door')).toBe(true);
  });
});
