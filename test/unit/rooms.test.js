import { describe, it, expect } from 'vitest';
import { ROOMS } from '../../game/src/world/rooms/index.js';
import { isFree, findPath } from '../../game/src/engine/collide.js';

const PIG = [10, 4];
const inside = (x, y, r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;

describe('rooms', () => {
  for (const [id, room] of Object.entries(ROOMS)) {
    it(`${id}: every hiding spot can be reached and stood in`, () => {
      const spawn = Object.values(room.spawn)[0];
      for (const h of room.hides || []) {
        let ok = false;
        for (let x = h.x; x < h.x + h.w && !ok; x++) {
          for (let y = h.y + 1; y <= h.y + h.h && !ok; y++) {
            if (!inside(x, y - 1, h) || !isFree(x, y, PIG[0], PIG[1], room.solids, room.bounds)) continue;
            ok = !!findPath(spawn[0], spawn[1], x, y, PIG[0], PIG[1], room.solids, room.bounds);
          }
        }
        expect(ok, `${id} / ${h.name}`).toBe(true);
      }
    });
  }
});
