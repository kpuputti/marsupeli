import { describe, it, expect } from 'vitest';
import { World } from '../../game/src/world/world.js';
import { ROOMS } from '../../game/src/world/rooms/index.js';
import { walkTo, headless } from '../../game/src/world/bot.js';

const make = (name = 'toto') => {
  const room = ROOMS.olohuone;
  return new World({ room, pigs: [{ name, x: room.spawn[name][0], y: room.spawn[name][1] }] });
};

describe('movement in the living room', () => {
  it('walks to every corner of the room', () => {
    const w = make();
    const step = headless(w);
    for (const [x, y] of [[60, 180], [20, 140], [110, 130], [18, 200], [60, 146], [97, 238]]) {
      expect(walkTo(w, x, y, step), `reach ${x},${y}`).toBe(true);
    }
  });
  it('cannot walk through the sofa', () => {
    const w = make();
    w.pig.x = 60; w.pig.y = 130;
    for (let i = 0; i < 120; i++) w.update({ x: 0, y: -1 });
    expect(w.pig.y).toBeGreaterThanOrEqual(119);
  });
  it('Toto is faster than Taco', () => {
    const a = make('toto'), b = make('taco');
    for (const w of [a, b]) { w.pig.x = 20; w.pig.y = 200; for (let i = 0; i < 60; i++) w.update({ x: 1, y: 0 }); }
    expect(a.pig.x).toBeGreaterThan(b.pig.x);
  });
  it('is deterministic', () => {
    const run = () => { const w = make(); const s = headless(w); walkTo(w, 20, 140, s); return w.snapshot(); };
    expect(run()).toEqual(run());
  });
});
