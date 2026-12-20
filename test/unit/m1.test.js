import { describe, it, expect } from 'vitest';
import { walkTo, wait } from '../../game/src/world/bot.js';
import { startMission } from './helpers.js';

describe('mission 1: Heinävarkaus', () => {
  it('a sneaky bot wins with 3 hearts', () => {
    const { w, step } = startMission('heinavarkaus');
    // wait for Tikva to walk away from the left side, sneak up the left wall via the box
    expect(walkTo(w, 60, 222, step)).toBe(true);
    expect(walkTo(w, 19, 182, step)).toBe(true);
    step({ x: 0, y: 0, papana: true }); // a papana keeps Tikva busy
    expect(walkTo(w, 18, 128, step)).toBe(true);
    expect(w.pig.carry).toBe('hay');
    // home along the window side, away from the sniffing dog
    expect(walkTo(w, 92, 128, step)).toBe(true);
    expect(walkTo(w, 97, 236, step)).toBe('ended');
    expect(w.status).toBe('won');
    expect(w.stats.caught).toBe(0);
    expect(w.result.hearts).toBe(3);
  });

  it('being herded while carrying the hay drops it once and is no free win', () => {
    const { w, step } = startMission('heinavarkaus');
    w.pig.x = 30; w.pig.y = 128;
    step({ x: 0, y: 0 });
    expect(w.pig.carry).toBe('hay');
    const tik = w.petsOf('tikva')[0];
    w.pig.x = 70; w.pig.y = 190;
    tik.x = 60; tik.y = 196; tik.route = [[60, 196]];
    for (let i = 0; i < 600 && !w.pig.herd; i++) step({ x: 0, y: 0 });
    expect(w.pig.herd).not.toBe(null);
    wait(w, 300, step);
    expect(w.status).toBe('play');
    expect(w.pig.carry).toBe(null);
    expect(w.items.filter((i) => i.kind === 'hay' && !i.taken)).toHaveLength(1);
  });

  it('Tikva herds a careless Taco home but the mission can still be won', () => {
    const { w, step } = startMission('heinavarkaus');
    w.pig.x = 70; w.pig.y = 190;
    const tik = w.petsOf('tikva')[0];
    tik.x = 60; tik.y = 196; tik.route = [[60, 196]];
    let herded = false;
    for (let i = 0; i < 600 && !herded; i++) { step({ x: 0, y: 0 }); herded = w.pig.herd != null; }
    expect(herded).toBe(true);
    expect(w.stats.caught).toBe(1);
    wait(w, 240, step);
    expect(w.inZone(w.pig, 'home')).toBe(true);
    tik.route = [[100, 140]];
    wait(w, 300, step);
    expect(walkTo(w, 18, 128, step)).toBe(true);
    expect(walkTo(w, 97, 236, step)).toBe('ended');
    expect(w.result.hearts).toBeLessThan(3);
    expect(w.result.hearts).toBeGreaterThanOrEqual(1);
  });

  it('Tikva sniffs a papana instead of chasing', () => {
    const { w, step } = startMission('heinavarkaus');
    const tik = w.petsOf('tikva')[0];
    w.pig.x = 40; w.pig.y = 150;
    step({ x: 0, y: 0, papana: true });
    tik.x = 60; tik.y = 160;
    let sniffed = false;
    for (let i = 0; i < 300; i++) { step({ x: 0, y: 0 }); if (tik.state === 'sniff') sniffed = true; }
    expect(sniffed).toBe(true);
    expect(w.papanat[0].sniffed).toBe(true);
  });

  it('a hidden Taco is not noticed', () => {
    const { w, step } = startMission('heinavarkaus');
    const tik = w.petsOf('tikva')[0];
    w.pig.x = 60; w.pig.y = 146; // under the table
    step({ x: 0, y: 0, power: true });
    expect(w.pig.hidden).toBe('shadow');
    tik.x = 70; tik.y = 160; tik.route = [[70, 160], [50, 160]];
    for (let i = 0; i < 300; i++) step({ x: 0, y: 0 });
    expect(w.stats.caught).toBe(0);
    expect(tik.alarm).toBe(0);
  });

  it('a papana dropped from the hiding box lands outside it, and Tikva never sniffs forever', () => {
    const { w, step } = startMission('heinavarkaus');
    expect(walkTo(w, 20, 181, step, 1800, 1)).toBe(true);
    step({ x: 0, y: 0, power: true });
    expect(w.pig.hidden).toBe('box');
    w.pig.face = 1;
    step({ x: 0, y: 0, papana: true });
    const pap = w.papanat.at(-1);
    expect(w.free(pap.x, pap.y, [2, 2])).toBe(true);
    // and a papana inside furniture next to Tikva: she sniffs it or gives up
    const tik = w.petsOf('tikva')[0];
    const solid = w.room.solids[0];
    w.papanat.push({ id: 999, x: solid.x + solid.w / 2, y: solid.y + solid.h / 2, t: 0, sniffed: false, by: 'taco' });
    tik.state = 'sniff'; tik.target = 999; tik.sniffT = 0; tik.sniffWalk = 0;
    wait(w, 60 * 8, step);
    expect(tik.state).not.toBe('sniff');
  });
});
