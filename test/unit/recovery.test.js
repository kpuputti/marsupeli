// M21 recovery runs: a kid plays randomly for a while (mashing buttons,
// dropping things, getting caught), then the mission bot takes over and must
// still win. Finds soft-locks: items lost for good, stuck pets, broken state.
import { describe, it, expect } from 'vitest';
import { BOTS } from '../../game/src/world/bots/index.js';
import { makeRng } from '../../game/src/engine/rng.js';
import { startMission } from './helpers.js';

function randomKid(seed) {
  const r = makeRng(seed * 104729 + 5);
  let hold = 0, inp = { x: 0, y: 0 };
  return () => {
    if (--hold <= 0) {
      hold = r.int(5, 90);
      const a = r.range(0, Math.PI * 2), m = r.pick([0, 0.5, 1, 1]);
      inp = { x: Math.cos(a) * m, y: Math.sin(a) * m };
    }
    return { ...inp, power: r.range(0, 1) < 0.02, papana: r.range(0, 1) < 0.01, swap: r.range(0, 1) < 0.005 };
  };
}

const IDS = ['koputus', 'nuuskija', 'liukas', 'aarre', 'lumiukko', 'sokkelo', 'porkkanat', 'jouluaamu'];

describe('recovery: random play, then the bot still wins', () => {
  for (const id of IDS) {
    it(id, () => {
      const bad = [];
      for (let seed = 1; seed <= 20; seed++) {
        const { w, step } = startMission(id, seed);
        const k = randomKid(seed), r = makeRng(seed);
        const frames = r.int(5, 40) * 60;
        for (let i = 0; i < frames && w.status === 'play'; i++) step(k());
        step({ x: 0, y: 0 });
        if (w.status === 'play') BOTS[id](w, step);
        // a random kid may win by luck, and in the finale it may run the clock out
        if (w.status !== 'won' && !(id === 'jouluaamu' && w.status === 'lost')) bad.push(`seed ${seed}: ${w.status} at ${w.t.toFixed(0)} s`);
      }
      expect(bad).toEqual([]);
    }, 60000);
  }
});
