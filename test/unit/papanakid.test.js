// M21 kid play: in every room, Taco drops papanat non-stop for 10 minutes of
// free roaming. Nothing breaks, the floor keeps at most PAPANA_MAX, the save
// stays tiny, and it stays fast.
import { describe, it, expect } from 'vitest';
import { World, PAPANA_MAX } from '../../game/src/world/world.js';
import { ROOMS } from '../../game/src/world/rooms/index.js';
import { pihaWinter } from '../../game/src/world/rooms/piha.js';
import { freeRoam } from '../../game/src/missions/index.js';
import { makeRng } from '../../game/src/engine/rng.js';
import { defaults, addPapana } from '../../game/src/save.js';

describe('a kid drops papanat for 10 minutes in every room', () => {
  for (const [id, room] of [...Object.entries(ROOMS), ['piha (winter)', pihaWinter]]) {
    it(id, () => {
      const w = new World({ room, mission: freeRoam(room, { met: ['simo', 'toopertti'] }), pigs: ['toto', 'chico', 'taco'].map((n) => ({ name: n, x: room.spawn[n][0], y: room.spawn[n][1] })), seed: 4 });
      w.active = 2;
      const s = defaults(), r = makeRng(9);
      let inp = { x: 0, y: 0 }, total = 0;
      const t0 = performance.now();
      for (let i = 0; i < 10 * 60 * 60; i++) {
        if (i % 45 === 0) { const a = r.range(0, Math.PI * 2); inp = { x: Math.cos(a), y: Math.sin(a) }; }
        w.update({ ...inp, papana: i % 9 === 0 });
        for (const e of w.events) if (e.type === 'papana') { total++; addPapana(s, w.room.id, w.stats.papanat); }
      }
      const ms = performance.now() - t0;
      expect(total).toBeGreaterThan(2000);
      expect(w.papanat.length).toBeLessThanOrEqual(PAPANA_MAX);
      expect(Number.isFinite(w.pig.x) && Number.isFinite(w.pig.y)).toBe(true);
      expect(JSON.stringify(s).length).toBeLessThan(2000);
      expect(s.papanat.total).toBe(total);
      // 36 000 frames: well under the phone's budget (16 ms a frame) even
      // allowing for a much slower CPU than this machine
      expect(ms / 36000).toBeLessThan(1);
    }, 60000);
  }
});
