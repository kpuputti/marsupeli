import { describe, it, expect } from 'vitest';
import { walkTo, wait, avoidSnacks } from '../../game/src/world/bot.js';
import { startMission } from './helpers.js';

function pomotaPulla(w, step) {
  expect(walkTo(w, 19, 172, step, 1800, 2.5, avoidSnacks)).toBe(true);
  step({ x: 0, y: -1 }); // face up
  step({ x: 0, y: 0, power: true });
  wait(w, 240, step);
}

describe('mission 2: Kurkkuryöstö', () => {
  it('Pulla blocks the crate until POMOTA', () => {
    const { w, step } = startMission('kurkkuryosto');
    expect(walkTo(w, 18, 139, step, 900)).toBe(false);
    expect(w.pig.carry).toBe(null);
    pomotaPulla(w, step);
    expect(w.petsOf('pulla')[0].x).toBeGreaterThan(50);
    expect(walkTo(w, 18, 139, step)).toBe(true);
    expect(w.pig.carry).toBe('cucumber');
  });

  it('a careful bot carries all three home for 3 hearts', () => {
    const { w, step } = startMission('kurkkuryosto');
    for (let i = 0; i < 3; i++) {
      pomotaPulla(w, step);
      expect(walkTo(w, 18, 139, step, 1800, 2.5, avoidSnacks)).toBe(true);
      expect(w.pig.carry).toBeTruthy();
      const r = walkTo(w, 99, 231, step, 1800, 2.5, avoidSnacks);
      expect(r).toBe(i === 2 ? 'ended' : true);
      if (i < 2) wait(w, 200, step); // Pulla strolls back
    }
    expect(w.status).toBe('won');
    expect(w.stats.ache).toBe(0);
    expect(w.result.hearts).toBe(3);
  });

  it('eating four snacks gives a stomach ache: slow and papanat pop out, then it calms down', () => {
    const { w, step } = startMission('kurkkuryosto');
    const pig = w.pig;
    for (const it of w.items.filter((i) => i.snack).slice(0, 4)) { pig.x = it.x; pig.y = it.y; step({ x: 0, y: 0 }); }
    expect(pig.ache).toBe(1);
    expect(w.stats.ache).toBe(1);
    const n = w.papanat.length;
    pig.x = 60; pig.y = 220;
    for (let i = 0; i < 60; i++) step({ x: 1, y: 0 });
    expect(pig.x - 60).toBeLessThan(38 * 0.6 + 1);
    wait(w, 200, step);
    expect(w.papanat.length).toBeGreaterThan(n);
    wait(w, 600, step);
    expect(pig.ache).toBe(0);
  });
});
