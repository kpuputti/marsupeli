import { describe, it, expect } from 'vitest';
import { walkTo, wait } from '../../game/src/world/bot.js';
import { m13Bot } from '../../game/src/world/bots/m13.js';
import { MOUNDS } from '../../game/src/missions/m13-lumiukko.js';
import { onPath } from '../../game/src/world/rooms/etupiha.js';
import { startMission } from './helpers.js';

// digs the mounds in order, never uses VINGU, never warms up
function sloppy13(w, step) {
  for (let g = 0; g < 60 && w.status === 'play'; g++) {
    const c = w.items.find((i) => i.id === w.ms.carrot);
    if (w.pig.carry) { walkTo(w, 70, 176, step, 600, 3); continue; }
    if (!c.hidden && !c.taken) { walkTo(w, c.x, c.y, step, 600, 3); continue; }
    const m = w.items.find((i) => i.dig && !i.taken);
    if (m && !w.ms.found) { walkTo(w, m.x, m.y, step, 600, 3); wait(w, 60, step); continue; }
    wait(w, 30, step);
  }
}
const calm = (w) => { w.pets.length = 0; };

describe('mission 13: Lumiukon nenä', () => {
  it('a careful bot wins with 3 hearts', () => {
    for (const seed of [1, 2, 4, 6, 7, 8]) {
      const { w, step } = startMission('lumiukko', seed);
      m13Bot(w, step);
      expect(w.status, `seed ${seed}`).toBe('won');
      expect(w.result.hearts, `seed ${seed}`).toBe(3);
    }
  });

  it('a sloppy kid still wins, with fewer hearts', () => {
    let less = 0;
    for (const seed of [1, 2, 4, 6]) {
      const { w, step } = startMission('lumiukko', seed);
      sloppy13(w, step);
      expect(w.status).toBe('won');
      expect(w.result.hearts).toBeGreaterThanOrEqual(1);
      if (w.result.hearts < 3) less++;
    }
    expect(less).toBeGreaterThanOrEqual(3);
  });

  it('deep snow is slow, the path is fast, and your tracks become path after two passes', () => {
    const { w, step } = startMission('lumiukko');
    calm(w);
    expect(onPath(46, 132)).toBe(true);
    expect(w.floorSpeed({ x: 46, y: 132 })).toBe(1);
    expect(w.floorSpeed({ x: 100, y: 200 })).toBeLessThan(0.6);
    // walk back and forth over the same strip
    w.pig.x = 90; w.pig.y = 220;
    for (let i = 0; i < 40; i++) step({ x: 1, y: 0 });
    const x1 = w.pig.x;
    expect(w.floorSpeed({ x: 100, y: 220 })).toBeLessThan(1);
    for (let i = 0; i < 40; i++) step({ x: -1, y: 0 });
    expect(w.floorSpeed({ x: 100, y: 220 })).toBe(1);
    expect(x1).toBeGreaterThan(95);
  });

  it('KYLMÄ fills in the snow, shivering slows you, the porch mat warms you up', () => {
    const { w, step } = startMission('lumiukko');
    calm(w);
    w.pig.x = 100; w.pig.y = 200;
    for (let i = 0; i < 60 * 15 && !w.pig.shiver; i++) step({ x: 0, y: 0 });
    expect(w.pig.shiver).toBe(true);
    expect(w.stats.shivered).toBe(1);
    expect(w.mission.speedScale(w, w.pig)).toBe(0.5);
    w.pig.x = 58; w.pig.y = 116;
    for (let i = 0; i < 60 * 3; i++) step({ x: 0, y: 0 });
    expect(w.pig.shiver).toBe(false);
    expect(w.status).toBe('play');
  });

  it('standing still on a mound digs it; the carrot is under one of the far ones', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const { w, step } = startMission('lumiukko', seed);
      calm(w);
      const under = w.items.find((i) => i.dig && i.carrot);
      expect(MOUNDS.findIndex(([x, y]) => x === under.x && y === under.y)).toBeGreaterThanOrEqual(2);
      w.pig.x = under.x; w.pig.y = under.y;
      wait(w, 60, step);
      expect(under.taken).toBe(true);
      expect(w.ms.found).toBe(true);
    }
  });

  it('Toopertti dives at you when you carry the nose; VINGU! sends him back to the feeder', () => {
    const { w, step } = startMission('lumiukko');
    const t = w.petsOf('toopertti')[0];
    w.pets = [t];
    const under = w.items.find((i) => i.dig && i.carrot);
    w.pig.x = under.x; w.pig.y = under.y;
    wait(w, 60, step);
    step({ x: 0, y: 0 });
    expect(w.pig.carry).toBe('carrot');
    for (let i = 0; i < 300 && t.state !== 'dive'; i++) step({ x: 0, y: 0 });
    expect(t.state).toBe('dive');
    for (let i = 0; i < 300 && Math.hypot(t.x - w.pig.x, t.y - w.pig.y) > 40; i++) step({ x: 0, y: 0 });
    step({ x: 0, y: 0, power: true });
    expect(t.state).toBe('home');
    expect(w.pig.carry).toBe('carrot');
    // without VINGU! he snatches it
    for (let i = 0; i < 900 && !w.stats.snatched; i++) step({ x: 0, y: 0 });
    expect(w.stats.snatched).toBe(1);
    expect(w.pig.carry).toBe(null);
  });

  it('every mound, the snowman and the porch can be reached', () => {
    const { w } = startMission('lumiukko');
    for (const s of [...MOUNDS, [70, 176], [58, 114]]) expect(w.path({ x: 58, y: 116 }, s), `${s}`).toBeTruthy();
  });
});
