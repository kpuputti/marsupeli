import { describe, it, expect } from 'vitest';
import { walkTo, wait } from '../../game/src/world/bot.js';
import { startMission } from './helpers.js';

describe('mission 3: Kultainen porkkana', () => {
  it('a bot that keeps away from Pilli wins with 3 hearts', () => {
    const { w, step: raw } = startMission('kultainenporkkana');
    const p = w.petsOf('pilli')[0];
    // like a kid: VINGU! when Pilli gets close
    const step = (inp) => raw({ ...inp, power: p.state === 'chase' && Math.hypot(p.x - w.pig.x, p.y - w.pig.y) < 22 });
    const keepAway = (ww) => ww.pets.map((p) => ({ x: p.x - 22, y: p.y - 14, w: 44, h: 22 }));
    expect(walkTo(w, 60, 166, step, 1800, 2.5, keepAway)).toBe(true);
    expect(w.pig.carry).toBe('golden');
    expect(walkTo(w, 20, 252, step, 1800, 2.5, keepAway)).toBe('ended');
    expect(w.result.hearts).toBe(3);
  });

  it('Pilli chases a moving pig and pounces', () => {
    const { w, step } = startMission('kultainenporkkana');
    const p = w.petsOf('pilli')[0];
    w.pig.x = 80; w.pig.y = 200;
    let pounced = false;
    for (let i = 0; i < 400 && !pounced; i++) { step({ x: i % 60 < 30 ? 0.3 : -0.3, y: 0 }); pounced = p.state === 'pounce'; }
    expect(pounced).toBe(true);
    expect(w.stats.caught).toBe(1);
  });

  it('VINGU! startles Pilli and fills the MELU meter', () => {
    const { w, step } = startMission('kultainenporkkana');
    const p = w.petsOf('pilli')[0];
    w.pig.x = 86; w.pig.y = 200;
    step({ x: 0, y: 0, power: true });
    expect(p.state).toBe('startled');
    expect(w.noise).toBeGreaterThan(0.3);
    for (let k = 0; k < 3; k++) { wait(w, 65, step); step({ x: 0, y: 0, power: true }); }
    expect(w.ms.loud).toBe(true);
    expect(p.excitedT).toBeGreaterThan(0);
  });

  it('the yarn ball bumps Toto back', () => {
    const { w, step } = startMission('kultainenporkkana');
    const p = w.petsOf('pilli')[0];
    p.range = 0; // only swatting
    w.pig.x = 40; w.pig.y = 194;
    let hit = false;
    for (let i = 0; i < 600 && !hit; i++) { step({ x: 0, y: 0 }); hit = (w.stats.hits || 0) > 0; }
    expect(hit).toBe(true);
  });
});
