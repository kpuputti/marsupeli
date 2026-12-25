// M21 edge cases, on purpose: two mechanics at once, interruptions, and
// finishing on the last frame.
import { describe, it, expect } from 'vitest';
import { World, PIG_BOX } from '../../game/src/world/world.js';
import { ROOMS } from '../../game/src/world/rooms/index.js';
import { freeRoam } from '../../game/src/missions/index.js';
import { walkTo, wait, headless } from '../../game/src/world/bot.js';
import { BOTS } from '../../game/src/world/bots/index.js';
import { TIME } from '../../game/src/missions/m16-jouluaamu.js';
import { PULL } from '../../game/src/missions/m15-porkkanat.js';
import { overlaps, feetBox } from '../../game/src/engine/collide.js';
import { startMission } from './helpers.js';

const inSolid = (w, p) => w.room.solids.some((s) => overlaps(feetBox(p.x, p.y, PIG_BOX[0], PIG_BOX[1]), s));
const only = (w, ...kinds) => { w.pets = w.pets.filter((p) => kinds.includes(p.kind)); };

describe('edge cases', () => {
  it('Simo freezes you while Tikva herds you: both end, and you are free', () => {
    const { w, step } = startMission('sokkelo');
    only(w, 'simo');
    w.herdPig(w.pig, [20, 272], 3);
    w.pig.freeze = 2;
    wait(w, 6 * 60, step);
    expect(w.pig.herd).toBe(null);
    expect(w.pig.freeze).toBe(0);
    expect(inSolid(w, w.pig)).toBe(false);
    const x0 = w.pig.x, y0 = w.pig.y;
    for (let i = 0; i < 30; i++) step({ x: 0, y: -1 });
    expect(Math.hypot(w.pig.x - x0, w.pig.y - y0)).toBeGreaterThan(0);
  });

  it('a knock while Tikva sniffs a papana: she finishes or comes back, never stuck', () => {
    const { w, step } = startMission('porkkanat');
    const tk = w.petsOf('tikva')[0];
    w.pig.x = tk.x + 20; w.pig.y = tk.y; w.pig.papanat = 5;
    w.dropPapana(w.pig);
    let sniffed = false, lured = false;
    for (let i = 0; i < 60 * 20; i++) { step({ x: 0, y: 0 }); sniffed ||= tk.state === 'sniff'; lured ||= !!tk.lure; }
    expect(sniffed).toBe(true);
    expect(lured).toBe(true);
    wait(w, 60 * 10, step);
    expect(['patrol', 'alert', 'sniff', 'herd', 'lured']).toContain(tk.state);
  });

  it('VINGU! while Simo is shy does not break him', () => {
    const room = ROOMS.olohuone;
    const w = new World({ room, mission: freeRoam(room, { met: ['simo'] }), pigs: ['toto', 'chico', 'taco'].map((n) => ({ name: n, x: room.spawn[n][0], y: room.spawn[n][1] })), seed: 3 });
    const step = headless(w);
    const simo = w.petsOf('simo')[0];
    simo.state = 'shy'; simo.stT = 2;
    for (let i = 0; i < 5; i++) { step({ x: 0, y: 0, power: true }); wait(w, 30, step); }
    wait(w, 60 * 15, step);
    expect(simo.state).not.toBe('shy');
    expect(Number.isFinite(simo.x) && Number.isFinite(simo.y)).toBe(true);
  });

  it('KYLMÄ full while MÄRKÄ: slow, but still moving, and it wears off', () => {
    const { w, step } = startMission('lumiukko');
    only(w);
    w.pig.x = 40; w.pig.y = 200;
    w.pig.cold = 1; w.makeWet(w.pig, 3);
    step({ x: 0, y: 0 });
    expect(w.pig.shiver).toBe(true);
    const x0 = w.pig.x;
    for (let i = 0; i < 60; i++) step({ x: 1, y: 0 });
    expect(w.pig.x).toBeGreaterThan(x0 + 3);
    wait(w, 3 * 60, step);
    expect(w.pig.wet).toBe(0);
    expect(w.pig.cold).toBeLessThanOrEqual(1);
  });

  it('a herd interrupts a carrot pull: the pull resets and nothing is lost', () => {
    const { w, step } = startMission('porkkanat');
    only(w, 'pulla');
    const spot = w.items.find((i) => i.pull && !i.taken);
    w.pig.x = spot.sx; w.pig.y = spot.sy;
    wait(w, Math.round(PULL * 60 * 0.5), step);
    expect(w.ms.pullT).toBeGreaterThan(0.5);
    w.herdPig(w.pig, [24, 204], 2);
    step({ x: 0, y: 0 });
    expect(w.ms.pullT).toBe(0);
    expect(spot.taken).toBe(false);
    expect(w.pig.carry).toBe(null);
  });

  it('switching pigs mid-carry in the finale: the present stays with its pig', () => {
    const { w, step } = startMission('jouluaamu');
    only(w, 'pulla');
    const chico = w.pig;
    const own = w.items.find((i) => i.gift === 'chico');
    chico.x = own.x; chico.y = own.y;
    wait(w, 3, step);
    expect(chico.carry).toBe('giftGreen');
    step({ x: 0, y: 0, swap: true });
    expect(w.pig).not.toBe(chico);
    wait(w, 60, step);
    expect(chico.carry).toBe('giftGreen');
    expect(w.items.filter((i) => i.gift === 'chico').length).toBe(1);
    w.active = w.pigs.indexOf(chico);
    walkTo(w, 96, 132, step, 1800, 3);
    expect(w.ms.done).toEqual(['chico']);
  });

  it('Toopertti takes the only carrot: it can be fetched back and the mission won', () => {
    const { w, step } = startMission('lumiukko', 2);
    const bird = w.petsOf('toopertti')[0];
    const carrot = w.items.find((i) => i.kind === 'carrot');
    // reveal it and let the bird have it
    for (let g = 0; g < 60 * 60 && !w.stats.snatched && w.status === 'play'; g++) {
      if (!carrot.taken && !carrot.dig) { w.pig.x = carrot.x; w.pig.y = carrot.y; }
      step({ x: 0, y: 0 });
    }
    expect(w.stats.snatched || bird.carry || w.status === 'won').toBeTruthy();
    BOTS.lumiukko(w, step);
    expect(w.status).toBe('won');
  });

  it('finishing on the very last frame of the finale wins (not lost)', () => {
    const { w, step } = startMission('jouluaamu');
    only(w, 'pulla');
    for (const pig of w.pigs) {
      w.active = w.pigs.indexOf(pig);
      const it = w.items.find((i) => i.gift === pig.name);
      pig.x = it.x; pig.y = it.y;
      step({ x: 0, y: 0 });
      expect(pig.carry).toBeTruthy();
    }
    // two presents under the tree
    for (const pig of w.pigs.slice(0, 2)) { pig.x = 96; pig.y = 132; step({ x: 0, y: 0 }); }
    expect(w.ms.done.length).toBe(2);
    const last = w.pigs[2];
    w.t = TIME - 1 / 60;
    last.x = 96; last.y = 132;
    step({ x: 0, y: 0 });
    expect(w.status).toBe('won');
  });

  it('the finale is lost exactly when the clock reaches 0:00', () => {
    const { w, step } = startMission('jouluaamu');
    only(w, 'pulla');
    w.t = TIME - 2 / 60;
    step({ x: 0, y: 0 });
    expect(w.status).toBe('play');
    step({ x: 0, y: 0 });
    expect(w.status).toBe('lost');
  });

  it('Tikva leaves a pig in the basket alone, and does not camp by it', () => {
    const { w, step } = startMission('porkkanat', 1);
    only(w, 'tikva', 'pulla');
    const tk = w.petsOf('tikva')[0];
    w.pig.x = 24; w.pig.y = 204;
    let camped = 0;
    for (let i = 0; i < 60 * 15; i++) { step({ x: 0, y: 0 }); if (tk.state === 'herd' || tk.state === 'alert') camped++; }
    expect(w.stats.caught).toBe(0);
    expect(camped).toBe(0);
  });
});
