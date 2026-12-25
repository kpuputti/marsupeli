// M20: a "careful kid" (a mission bot's plan with a wobbly stick, pauses and
// late buttons) always finishes missions 9–16, and the hearts spread: 3♥ is
// reachable and 2♥ is common. The table is in DECISIONS.md.
import { describe, it, expect } from 'vitest';
import { BOTS } from '../../game/src/world/bots/index.js';
import { startMission } from './helpers.js';
import { kidStep } from './kid.js';

const IDS = ['koputus', 'nuuskija', 'liukas', 'aarre', 'lumiukko', 'sokkelo', 'porkkanat', 'jouluaamu'];

describe('difficulty of missions 9–16', () => {
  it('a careful kid always finishes, and the hearts spread', () => {
    const hearts = [0, 0, 0, 0];
    for (const id of IDS) {
      for (let seed = 1; seed <= 5; seed++) {
        const { w, step } = startMission(id, seed);
        BOTS[id](w, kidStep(step, seed));
        expect(w.status, `${id} seed ${seed}`).toBe('won');
        hearts[w.result.hearts]++;
      }
    }
    const n = IDS.length * 5;
    expect(hearts[3] / n).toBeGreaterThan(0.25);
    expect(hearts[2] / n).toBeGreaterThan(0.2);
    expect(hearts[3] / n).toBeLessThan(0.8);
  }, 60000);
});
