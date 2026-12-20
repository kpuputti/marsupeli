import { describe, it, expect } from 'vitest';
import { walkTo, wait } from '../../game/src/world/bot.js';
import { startMission } from './helpers.js';

// Sneak: the bot's joystick only goes half way, so no papanat drop.
const sneaky = (raw) => (inp) => {
  const m = Math.hypot(inp.x, inp.y);
  const k = m > 0.55 ? 0.55 / m : 1;
  return raw({ ...inp, x: inp.x * k, y: inp.y * k });
};
const SPOTS = { basket: [104, 228], bench: [24, 160], coats: [102, 128], box: [20, 225] };
const hideIn = (w, step, id) => {
  const [x, y] = SPOTS[id];
  expect(walkTo(w, x, y, step, 900)).toBe(true);
  step({ x: 0, y: 0, power: true });
  expect(w.pig.hidden).toBeTruthy();
};
const untilRing = (w, step) => { const r = w.ms.round; for (let i = 0; i < 4000 && w.status === 'play' && w.ms.round === r; i++) step({ x: 0, y: 0 }); };

describe('mission 5: Ovikello soi!', () => {
  it('a sneaky bot hides in a new spot each time and wins 3 hearts', () => {
    const { w, step: raw } = startMission('ovikello');
    const step = sneaky(raw);
    for (const id of ['basket', 'bench', 'coats']) {
      hideIn(w, step, id);
      expect(w.papanat.length).toBe(0);
      wait(w, 60, step);
      untilRing(w, step);
    }
    expect(w.status).toBe('won');
    expect(w.result.hearts).toBe(3);
    expect(w.ms.blocked).toEqual(['basket', 'bench', 'coats']);
  });

  it('running leaves a papana trail that leads Tikva to the hiding spot', () => {
    const { w, step } = startMission('ovikello');
    hideIn(w, step, 'box');
    expect(w.papanat.length).toBeGreaterThan(0);
    for (let i = 0; i < 1500 && w.ms.round === 1; i++) step({ x: 0, y: 0 });
    expect(w.stats.found).toBe(1);
  });

  it('being in the open when the door opens counts as seen', () => {
    const { w, step } = startMission('ovikello');
    wait(w, 10 * 60 + 5, step);
    expect(w.ms.phase).toBe('open');
    expect(w.stats.seen).toBe(1);
  });

  it('a used hiding spot gets blocked', () => {
    const { w, step: raw } = startMission('ovikello');
    const step = sneaky(raw);
    hideIn(w, step, 'basket');
    untilRing(w, step);
    expect(w.ms.blocked).toContain('basket');
    walkTo(w, ...SPOTS.basket, step, 900);
    step({ x: 0, y: 0, power: true });
    expect(w.pig.hidden).toBeFalsy();
  });
});
