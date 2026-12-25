import { describe, it, expect } from 'vitest';
import { walkTo } from '../../game/src/world/bot.js';
import { m14Bot } from '../../game/src/world/bots/m14.js';
import { LANES } from '../../game/src/world/rooms/autotalli.js';
import { startMission } from './helpers.js';

function sloppy14(w, step) {
  for (let g = 0; g < 40 && w.status === 'play'; g++) {
    const sack = w.items.find((i) => i.id === w.ms.sack);
    if (w.pig.carry === 'bag') walkTo(w, 18, 330, step, 900, 3); else walkTo(w, sack.x, sack.y, step, 900, 3);
  }
}

describe('mission 14: Autotallin sokkelo', () => {
  it('a careful bot wins with 3 hearts', () => {
    for (const seed of [1, 2, 3]) {
      const { w, step } = startMission('sokkelo', seed);
      m14Bot(w, step);
      expect(w.status).toBe('won');
      expect(w.result.hearts).toBe(3);
    }
  });

  it('a sloppy kid gets herded and licked, but still wins', () => {
    const { w, step } = startMission('sokkelo');
    sloppy14(w, step);
    expect(w.status).toBe('won');
    expect(w.stats.caught).toBeGreaterThan(0);
    expect(w.result.hearts).toBeGreaterThanOrEqual(1);
    expect(w.result.hearts).toBeLessThan(3);
  });

  it('it is a real maze: the way to the sack zigzags through every lane', () => {
    const { w } = startMission('sokkelo');
    const path = w.path({ x: 18, y: 332 }, [102, 124]);
    expect(path).toBeTruthy();
    let len = 0, prev = [18, 332];
    for (const p of path) { len += Math.hypot(p[0] - prev[0], p[1] - prev[1]); prev = p; }
    expect(len).toBeGreaterThan(400);
    for (const y of LANES) expect(path.some((p) => Math.abs(p[1] - y) < 20), `lane ${y}`).toBe(true);
  });

  it('herded back with the sack: it stays where Tikva caught you', () => {
    const { w, step } = startMission('sokkelo');
    const tk = w.petsOf('tikva')[0];
    w.pets = [tk];
    const sack = w.items.find((i) => i.id === w.ms.sack);
    w.pig.x = sack.x; w.pig.y = sack.y;
    step({ x: 0, y: 0 });
    expect(w.pig.carry).toBe('bag');
    w.pig.x = tk.x + 8; w.pig.y = tk.y;
    for (let i = 0; i < 200 && !w.stats.caught; i++) step({ x: 0, y: 0 });
    expect(w.stats.caught).toBe(1);
    expect(w.pig.carry).toBe(null);
    expect(sack.taken).toBe(false);
    expect(sack.y).toBeLessThan(300);
    // herded home, Tikva leaves you be
    for (let i = 0; i < 600; i++) step({ x: 0, y: 0 });
    expect(w.inZone(w.pig, 'home')).toBe(true);
    expect(w.stats.caught).toBe(1);
  });
});
