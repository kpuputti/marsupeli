import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { audio, SOUNDS, TRACKS, ROOM_MUSIC } from '../../game/src/audio/audio.js';
import { ROOMS } from '../../game/src/world/rooms/index.js';
import { walkTo, wait } from '../../game/src/world/bot.js';
import { startMission } from './helpers.js';

const files = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? files(p) : p.endsWith('.js') ? [p] : []; });

// run steps and collect the sound ids the world asked for
function recorder(w, step) {
  const heard = [];
  return { heard, step: (inp) => { step(inp); for (const e of w.events) if (e.type === 'sfx') heard.push(e.id); } };
}

describe('audio', () => {
  it('has every sound the storyboard lists (musa is the music)', () => {
    const src = readFileSync('storyboard/sounds.js', 'utf8');
    const ids = [...src.matchAll(/\{ id: '([a-z]+)'/g)].map((m) => m[1]);
    expect(ids.length).toBe(16);
    for (const id of ids) if (id !== 'musa') expect(SOUNDS[id], id).toBeTypeOf('function');
    expect(TRACKS.koti.mel.length).toBe(16);
  });

  it('every sound id used in the game code exists', () => {
    const used = new Set();
    for (const f of files('game/src')) {
      for (const m of readFileSync(f, 'utf8').matchAll(/(?:sfx|audio\.play)\('([a-z]+)'/g)) used.add(m[1]);
    }
    expect(used.size).toBeGreaterThan(15);
    for (const id of used) expect(SOUNDS[id], id).toBeTypeOf('function');
  });

  it('every room has music, every track loops 16 steps', () => {
    for (const id of Object.keys(ROOMS)) expect(TRACKS[ROOM_MUSIC[id]], id).toBeTruthy();
    for (const t of Object.values(TRACKS)) { expect(t.mel.length).toBe(16); expect(t.bass.length).toBe(16); }
  });

  it('stays silent until the first touch', () => {
    expect(audio.ctx).toBe(null);
    expect(audio.play('vingu')).toBe(false);
  });

  it('maps game events to sounds', () => {
    // Taco (mission 1): papana, hiding, footsteps, Tikva sniffing
    {
      const { w, step: raw } = startMission('heinavarkaus');
      const { heard, step } = recorder(w, raw);
      w.pig.x = 60; w.pig.y = 180; w.petsOf('tikva')[0].sight = 0;
      for (let i = 0; i < 60; i++) step({ x: i < 30 ? -1 : 1, y: 0 });
      step({ x: 0, y: 0, papana: true });
      step({ x: 0, y: 0, power: true });
      expect(heard).toEqual(expect.arrayContaining(['askel', 'papana', 'piiloudu']));
      w.pig.x = 70; w.pig.y = 140; w.dropPapana(w.pig);
      const tik = w.petsOf('tikva')[0]; tik.x = 60; tik.y = 140; tik.state = 'patrol';
      wait(w, 120, step);
      expect(heard).toContain('nuuh');
    }
    // Chico (mission 2): POMOTA, eating, stomach ache, purring Pulla
    {
      const { w, step: raw } = startMission('kurkkuryosto');
      const { heard, step } = recorder(w, raw);
      walkTo(w, 19, 166, step, 900);
      step({ x: 0, y: -1 }); step({ x: 0, y: 0, power: true });
      for (let i = 0; i < 4; i++) w.eat(w.pig, 0.3);
      for (const e of w.events) if (e.type === 'sfx') heard.push(e.id);
      wait(w, 60, step);
      expect(heard).toEqual(expect.arrayContaining(['pomota', 'kehrays', 'nam', 'maha']));
    }
    // Toto (mission 3): VINGU!, Pilli meows; winning plays the jingle
    {
      const { w, step: raw } = startMission('kultainenporkkana');
      const { heard, step } = recorder(w, raw);
      w.pig.x = 86; w.pig.y = 200;
      step({ x: 0, y: 0, power: true });
      w.win();
      for (const e of w.events) if (e.type === 'sfx') heard.push(e.id);
      expect(heard).toEqual(expect.arrayContaining(['vingu', 'valmis']));
    }
  });
});
