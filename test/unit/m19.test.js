// M19: chapter 2 sounds, the papana counter and record, the winter garden.
import { describe, it, expect } from 'vitest';
import { World, PAPANA_MAX } from '../../game/src/world/world.js';
import { ROOMS } from '../../game/src/world/rooms/index.js';
import { pihaWinter } from '../../game/src/world/rooms/piha.js';
import { freeRoam } from '../../game/src/missions/index.js';
import { BOTS } from '../../game/src/world/bots/index.js';
import { TRACKS, ROOM_MUSIC, SOUNDS } from '../../game/src/audio/audio.js';
import { defaults, addPapana } from '../../game/src/save.js';
import { PAPANA_CROWN } from '../../game/src/missions/meta.js';
import { wait } from '../../game/src/world/bot.js';
import { headless } from '../../game/src/world/bot.js';
import { startMission } from './helpers.js';

const roam = (room, opts) => {
  const w = new World({ room, mission: freeRoam(room, opts), pigs: ['toto', 'chico', 'taco'].map((n) => ({ name: n, x: room.spawn[n][0], y: room.spawn[n][1] })), seed: 1 });
  return { w, step: headless(w) };
};

describe('chapter 2 sounds', () => {
  it('the bots of missions 9–16 hear every new sound', () => {
    const heard = new Set();
    for (const id of ['koputus', 'nuuskija', 'liukas', 'aarre', 'lumiukko', 'sokkelo', 'porkkanat', 'jouluaamu']) {
      const { w, step: raw } = startMission(id, 1);
      BOTS[id](w, (inp) => { raw(inp); for (const e of w.events) if (e.type === 'sfx') heard.add(e.id); });
    }
    // knock and call, Simo's sniff and whine, Pulla's hiss, sliding, snow
    // steps, the attic rustle, the carrot pop, sleigh bells
    for (const id of ['kop', 'titityy', 'nuuski', 'vinku', 'sahina', 'liuku', 'narske', 'rapina', 'pops', 'kulkunen']) expect(heard, id).toContain(id);
  });

  it('shivering in the snow has its own sound', () => {
    const { w, step: raw } = startMission('lumiukko');
    const heard = [];
    w.pig.cold = 0.99; w.pig.x = 60; w.pig.y = 200;
    for (let i = 0; i < 60; i++) { raw({ x: i % 20 < 10 ? 1 : -1, y: 0 }); for (const e of w.events) if (e.type === 'sfx') heard.push(e.id); }
    expect(w.pig.shiver).toBe(true);
    expect(heard).toContain('vapina');
  });

  it('winter and Christmas music loops', () => {
    expect(ROOM_MUSIC.etupiha).toBe('talvi');
    expect(ROOM_MUSIC.joulutalo).toBe('joulu');
    expect(TRACKS[pihaWinter.music]).toBeTruthy();
    for (const id of ['talvi', 'joulu']) expect(TRACKS[id].mel.length).toBe(16);
    for (const id of ['liuku', 'narske', 'vapina', 'pops', 'kulkunen', 'nuuski']) expect(SOUNDS[id], id).toBeTypeOf('function');
  });
});

describe('papana fun', () => {
  it('free roaming counts papanat and shows the room record', () => {
    const { w, step } = roam(ROOMS.olohuone, { record: 5 });
    w.active = 2; // Taco never runs out
    expect(w.mission.hud(w).meters[0]).toMatchObject({ label: 'PAPANAT', text: '0', note: 'ennätys 5' });
    for (let i = 0; i < 7; i++) { step({ x: 0, y: 0, papana: true }); step({ x: 0, y: 0 }); }
    expect(w.stats.papanat).toBe(7);
    expect(w.mission.hud(w).meters[0]).toMatchObject({ text: '7', note: 'ennätys 7 ★' });
  });

  it('the save counts the total and keeps the best visit per room', () => {
    const s = defaults();
    for (let i = 1; i <= 12; i++) addPapana(s, 'keittio', i);
    addPapana(s, 'keittio', 3);
    addPapana(s, null, 0);
    expect(s.papanat.total).toBe(14);
    expect(s.papanat.rooms).toEqual({ keittio: 12 });
  });

  it('the secret crown comes at 1000 papanat, once', () => {
    const s = defaults();
    s.papanat.total = PAPANA_CROWN - 2;
    expect(addPapana(s, 'olohuone', 1)).toBe(false);
    expect(addPapana(s, 'olohuone', 2)).toBe(true);
    expect(s.hats).toContain('papanakruunu');
    expect(addPapana(s, 'olohuone', 3)).toBe(false);
  });

  it('a room full of papanat stays fast', () => {
    const { w, step } = roam(ROOMS.olohuone, { met: ['simo'] });
    w.active = 2;
    for (let i = 0; i < 2000; i++) step({ x: Math.sin(i / 30), y: Math.cos(i / 40), papana: i % 2 === 0 });
    expect(w.stats.papanat).toBeGreaterThan(900);
    expect(w.papanat.length).toBe(PAPANA_MAX);
    const t0 = performance.now();
    wait(w, 600, step);
    expect(performance.now() - t0).toBeLessThan(1500);
  });
});

describe('the house in winter', () => {
  it('the winter garden is the same garden, with snow and its own music', () => {
    const { w } = roam(pihaWinter, {});
    expect(w.room.id).toBe('piha');
    expect(pihaWinter.solids).toEqual(ROOMS.piha.solids);
    expect(w.items.some((i) => i.kind === 'dandelion')).toBe(false);
    expect(w.petsOf('taika').length).toBe(1);
  });

  it('after the finale every free-roam room has a garland, and keeps its own overlay', () => {
    expect(freeRoam(ROOMS.olohuone, { xmas: false }).drawOver).toBeUndefined();
    expect(freeRoam(ROOMS.olohuone, { xmas: true }).drawOver).toBeTypeOf('function');
    expect(freeRoam(ROOMS.joulutalo, { xmas: true }).drawOver).toBeUndefined();
    let dark = 0;
    const g = { fillRect: () => {}, set fillStyle(v) {}, set globalAlpha(v) {}, createRadialGradient: () => ({ addColorStop() {} }), beginPath() {}, arc() {}, fill() {}, save() {}, restore() {}, drawImage() {} };
    const room = { ...ROOMS.ullakko, drawOver: () => { dark++; } };
    freeRoam(room, { xmas: true }).drawOver(g, null, { time: 1 });
    expect(dark).toBe(1);
  });
});
