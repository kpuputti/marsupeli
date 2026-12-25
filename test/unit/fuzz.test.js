// Random "kid" play in every mission and every room's free roaming: nothing
// throws, nobody gets NaN, leaves the room or ends up inside furniture, and no
// pet stays stuck in one busy state (e.g. Tikva sniffing forever).
import { describe, it, expect } from 'vitest';
import { World, PIG_BOX } from '../../game/src/world/world.js';
import { ROOMS } from '../../game/src/world/rooms/index.js';
import { pihaWinter } from '../../game/src/world/rooms/piha.js';
import { MISSIONS, missionById, freeRoam } from '../../game/src/missions/index.js';
import { makeRng } from '../../game/src/engine/rng.js';
import { overlaps, feetBox } from '../../game/src/engine/collide.js';

const make = (mission, room, names, seed) => new World({ room, mission, pigs: names.map((n) => ({ name: n, x: room.spawn[n][0], y: room.spawn[n][1] })), seed });

// hold a direction for a while, mash buttons sometimes
export function kid(seed) {
  const r = makeRng(seed * 7919 + 3);
  let hold = 0, inp = { x: 0, y: 0 };
  return () => {
    if (--hold <= 0) {
      hold = r.int(5, 90);
      const a = r.range(0, Math.PI * 2), m = r.pick([0, 0.3, 0.6, 1, 1, 1]);
      inp = { x: Math.cos(a) * m, y: Math.sin(a) * m };
    }
    return { ...inp, power: r.range(0, 1) < 0.02, papana: r.range(0, 1) < 0.01, swap: r.range(0, 1) < 0.004 };
  };
}

function problemsIn(w, secs, seed) {
  const out = [];
  const b = w.room.bounds, k = kid(seed);
  const busy = new Map(); // pet -> seconds in the same busy state
  const frozen = new Map(); // pig -> seconds frozen in a row
  for (let i = 0; i < secs * 60 && w.status === 'play'; i++) {
    w.update(k());
    if (i % 10) continue;
    for (const p of w.pigs) {
      if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) out.push(`${p.name} NaN`);
      if (p.hidden === 'box' || (p.home && w.mission?.id === 'kotiin')) continue;
      const fb = feetBox(p.x, p.y, PIG_BOX[0], PIG_BOX[1]);
      if (fb.x < b.x - 0.5 || fb.y < b.y - 0.5 || fb.x + fb.w > b.x + b.w + 0.5 || fb.y + fb.h > b.y + b.h + 0.5) out.push(`${p.name} out of the room`);
      if (w.room.solids.some((s) => overlaps(fb, s))) out.push(`${p.name} inside furniture`);
      const f = p.freeze > 0 ? (frozen.get(p) || 0) + 10 / 60 : 0;
      frozen.set(p, f);
      if (f > 3) out.push(`${p.name} frozen too long`);
      if (p.freeze < 0 || p.freeze > 2.01) out.push(`${p.name} freeze out of range`);
      // meters and timers stay in range
      for (const k of ['cold', 'stomach']) if (p[k] != null && !(p[k] >= 0 && p[k] <= 1.001)) out.push(`${p.name} ${k} out of range (${p[k]})`);
      for (const k of ['stun', 'powerCd', 'hideT']) if (p[k] != null && !(p[k] >= 0)) out.push(`${p.name} ${k} negative`);
      if (!Number.isFinite(p.vx) || !Number.isFinite(p.vy) || Math.hypot(p.vx, p.vy) > 200) out.push(`${p.name} velocity out of range`);
    }
    for (const q of w.pets) {
      if (!Number.isFinite(q.x) || !Number.isFinite(q.y)) out.push(`${q.kind} NaN`);
      const bird = q.chaseBird && w.petsOf('toopertti')[0];
      // a new papana, yarn ball or bird perch is a new job
      const key = `${q.state}:${q.target ?? ''}:${q.yarn ?? ''}:${bird ? `${bird.gx | 0},${bird.gy | 0}` : ''}`;
      const prev = busy.get(q);
      const t = prev && prev.key === key ? prev.t + 10 / 60 : 0;
      busy.set(q, { key, t });
      if (['sniff', 'herd', 'chase', 'bedtime', 'walk', 'seek', 'trail', 'lured', 'play', 'knock', 'chirp', 'fly'].includes(q.state) && t > 30) out.push(`${q.kind} stuck in ${q.state}`);
      // (Simo's 'shy' is left out: a kid mashing VINGU! keeps him hiding, by design)
      if (q.lure && q.lure.t > 6.01) out.push(`${q.kind} lure out of range`);
      if (q.stT != null && !Number.isFinite(q.stT)) out.push(`${q.kind} stT not finite`);
    }
    if (w.mission && !w.mission.free && w.t > 0 && !(w.ms && typeof w.ms === 'object')) out.push('mission state lost');
    if (w.papanat.length > 600) out.push('too many papanat');
  }
  return [...new Set(out)];
}

describe('random play', () => {
  for (const m of MISSIONS.filter((x) => !x.notReady)) {
    const pigsets = m.pig === 'all' ? [['toto', 'chico', 'taco']] : m.pig === 'any' ? [['toto'], ['chico'], ['taco']] : [[m.pig]];
    for (const names of pigsets) {
      it(`${m.id} with ${names.join('+')}`, () => {
        for (let seed = 1; seed <= 3; seed++) expect(problemsIn(make(missionById(m.id), ROOMS[m.room], names, seed), 120, seed), `seed ${seed}`).toEqual([]);
      });
    }
  }
  for (const [id, room] of [...Object.entries(ROOMS), ['piha (winter)', pihaWinter]]) {
    it(`free roaming in ${id}`, () => {
      for (let seed = 1; seed <= 2; seed++) expect(problemsIn(make(freeRoam(room), room, ['toto', 'chico', 'taco'], seed), 120, seed), `seed ${seed}`).toEqual([]);
    });
    it(`free roaming in ${id} with Simo and Toopertti visiting`, () => {
      for (let seed = 1; seed <= 2; seed++) expect(problemsIn(make(freeRoam(room, { met: ['simo', 'toopertti'] }), room, ['toto', 'chico', 'taco'], seed), 120, seed), `seed ${seed}`).toEqual([]);
    });
  }
});
