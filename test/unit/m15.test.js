import { describe, it, expect } from 'vitest';
import { walkTo, wait } from '../../game/src/world/bot.js';
import { m15Bot } from '../../game/src/world/bots/m15.js';
import { PULL, NIBBLE_AFTER, EAT_ALL } from '../../game/src/missions/m15-porkkanat.js';
import { PULL_SPOTS } from '../../game/src/world/rooms/kellari.js';
import { startMission } from './helpers.js';

const alone = (w) => { w.pets = w.pets.filter((p) => p.kind === 'pulla'); };

describe('mission 15: Kellarin porkkanat', () => {
  it('a careful bot wins with 3 hearts', () => {
    for (const seed of [1, 2, 3]) {
      const { w, step } = startMission('porkkanat', seed);
      m15Bot(w, step);
      expect(w.status).toBe('won');
      expect(w.result.hearts).toBe(3);
    }
  });

  it('a sloppy kid who pulls whenever gets herded, but still wins', () => {
    const { w, step } = startMission('porkkanat');
    for (let g = 0; g < 60 && w.status === 'play'; g++) {
      if (w.pig.carry) { walkTo(w, 22, 204, step, 900, 3); continue; }
      const s = w.items.find((i) => i.pull && !i.taken);
      walkTo(w, s.sx, s.sy, step, 900, 1.5); wait(w, 150, step);
    }
    expect(w.status).toBe('won');
    expect(w.stats.caught).toBeGreaterThan(0);
    expect(w.result.hearts).toBeLessThan(3);
  });

  it('pulling takes 2 s of standing still; moving cancels it', () => {
    const { w, step } = startMission('porkkanat');
    alone(w);
    const [x, y] = PULL_SPOTS[0];
    w.pig.x = x; w.pig.y = y;
    wait(w, Math.round(PULL * 60 * 0.6), step);
    expect(w.ms.pullT).toBeGreaterThan(1);
    step({ x: 1, y: 0 });
    expect(w.ms.pullT).toBe(0);
    w.pig.x = x; w.pig.y = y;
    wait(w, Math.round(PULL * 60) + 5, step);
    expect(w.pig.carry).toBe('carrot');
  });

  it('standing still with a carrot: Chico nibbles it, and a nibbled-up carrot goes back in the sand', () => {
    const { w, step } = startMission('porkkanat');
    alone(w);
    const [x, y] = PULL_SPOTS[3];
    w.pig.x = x; w.pig.y = y;
    wait(w, Math.round(PULL * 60) + 5, step);
    expect(w.pig.carry).toBe('carrot');
    const left = w.items.filter((i) => i.pull && !i.taken).length;
    wait(w, Math.round((NIBBLE_AFTER + 0.5) * 60), step);
    expect(w.stats.nibbled).toBe(1);
    expect(w.pig.stomach).toBeGreaterThan(0);
    wait(w, Math.round(EAT_ALL * 60), step);
    expect(w.pig.carry).toBe(null);
    expect(w.stats.carrotsEaten).toBe(1);
    expect(w.items.filter((i) => i.pull && !i.taken).length).toBe(left + 1);
  });

  it('a knock makes Tikva look at the window, so you can pull in peace', () => {
    const { w, step } = startMission('porkkanat');
    const tk = w.petsOf('tikva')[0];
    let lured = false;
    for (let i = 0; i < 60 * 12 && !lured; i++) { step({ x: 0, y: 0 }); lured = !!tk.lure; }
    expect(lured).toBe(true);
  });

  it('every carrot and the basket can be reached', () => {
    const { w } = startMission('porkkanat');
    for (const s of PULL_SPOTS) expect(w.path({ x: 24, y: 204 }, s), `${s}`).toBeTruthy();
  });
});
