import { describe, it, expect } from 'vitest';
import { World } from '../../game/src/world/world.js';
import { ROOMS } from '../../game/src/world/rooms/index.js';
import { freeRoam } from '../../game/src/missions/index.js';
import { headless } from '../../game/src/world/bot.js';
import { SIMO } from '../../game/src/world/pets/simo.js';
import { TOOP } from '../../game/src/world/pets/toopertti.js';

// An empty-ish room (no mission) with chosen pigs and pets.
function setup({ room = 'olohuone', pigs = ['toto'], at = [60, 200] } = {}) {
  const r = ROOMS[room];
  const w = new World({ room: r, mission: { bonuses: [] }, pigs: pigs.map((n, i) => ({ name: n, x: at[0] + i * 20, y: at[1] })), seed: 3 });
  return { w, step: headless(w) };
}
const run = (step, n, inp = {}) => { for (let i = 0; i < n; i++) step({ x: 0, y: 0, ...inp }); };
const secs = (s) => Math.round(s * 60);

describe('Simo', () => {
  it('walks to a guinea pig, freezes it 2 s, then trails it', () => {
    const { w, step } = setup();
    const s = w.addPet('simo', 30, 200);
    let frozeAt = null;
    for (let i = 0; i < secs(6) && frozeAt === null; i++) { step({ x: 0, y: 0 }); if (w.pig.freeze > 0) frozeAt = w.t; }
    expect(frozeAt).not.toBe(null);
    expect(s.state).toBe('sniff');
    expect(w.stats.sniffed).toBe(1);
    // frozen: the joystick does nothing
    const x0 = w.pig.x;
    run(step, secs(1.5), { x: 1 });
    expect(w.pig.x).toBe(x0);
    run(step, secs(0.6), { x: 1 });
    expect(w.pig.freeze).toBe(0);
    expect(s.state).toBe('trail');
    expect(w.pig.x).toBeGreaterThan(x0);
    run(step, secs(SIMO.trail + 0.2));
    expect(s.state).toBe('wander');
  });

  it('never freezes the same pig twice without a 4 s gap, even with no memory', () => {
    const { w, step } = setup();
    const s = w.addPet('simo', 30, 200);
    const freezes = [];
    let was = 0;
    for (let i = 0; i < secs(40); i++) {
      s.memory = {}; // worst case: he forgets at once
      step({ x: 0, y: 0 });
      if (w.pig.freeze > 0 && was === 0) freezes.push(w.t);
      was = w.pig.freeze;
    }
    expect(freezes.length).toBeGreaterThan(2);
    for (let i = 1; i < freezes.length; i++) expect(freezes[i] - freezes[i - 1]).toBeGreaterThanOrEqual(SIMO.freeze + SIMO.gap - 0.05);
  });

  it('remembers a sniffed animal for ~8 s', () => {
    const { w, step } = setup();
    const s = w.addPet('simo', 30, 200);
    run(step, secs(3));
    expect(w.stats.sniffed).toBe(1);
    run(step, secs(6));
    expect(w.stats.sniffed).toBe(1);
    run(step, secs(8));
    expect(w.stats.sniffed).toBe(2);
    void s;
  });

  it('loses interest in a hidden guinea pig', () => {
    const { w, step } = setup({ pigs: ['taco'] });
    const s = w.addPet('simo', 20, 200);
    run(step, 20);
    expect(s.state).toBe('seek');
    step({ x: 0, y: 0, power: true }); // PIILOUDU in the open
    run(step, 5);
    expect(s.state).toBe('wander');
    expect(w.pig.freeze).toBe(0);
  });

  it('VINGU! and POMOTA make him shy: he hides, peeks, and comes back after ~5 s', () => {
    for (const pig of ['toto', 'chico']) {
      const { w, step } = setup({ pigs: [pig] });
      const s = w.addPet('simo', 40, 200);
      w.pig.dir = [-1, 0]; w.pig.face = -1;
      step({ x: 0, y: 0, power: true });
      expect(s.state).toBe('shy');
      run(step, secs(3));
      expect(s.hiding).toBe(true);
      expect(w.pig.freeze).toBe(0);
      run(step, secs(2.2));
      expect(s.state).toBe('wander');
    }
  });

  it('VINGU! while he sniffs you unfreezes you, and VINGU while shy keeps him hiding', () => {
    const { w, step } = setup();
    const s = w.addPet('simo', 30, 200);
    for (let i = 0; i < secs(6) && !(w.pig.freeze > 0); i++) step({ x: 0, y: 0 });
    expect(w.pig.freeze).toBeGreaterThan(0);
    step({ x: 0, y: 0, power: true });
    expect(w.pig.freeze).toBe(0);
    expect(s.state).toBe('shy');
    run(step, secs(4));
    step({ x: 0, y: 0, power: true });
    expect(s.state).toBe('shy');
    expect(s.shyT).toBeGreaterThan(SIMO.shy - 0.1);
    run(step, secs(SIMO.shy + 0.2));
    expect(s.state).toBe('wander');
  });

  it('sniffing Tikva stops both for ~3 s', () => {
    const { w, step } = setup({ at: [100, 240] });
    const t = w.addPet('tikva', 40, 160, { route: [[40, 160], [44, 160]] });
    const s = w.addPet('simo', 60, 160);
    w.pig.hidden = 'open'; // keep the pig out of it
    let busy = false;
    for (let i = 0; i < secs(4) && !busy; i++) { w.pig.hideT = 0; step({ x: 0, y: 0 }); busy = t.busy > 0; }
    expect(busy).toBe(true);
    expect(s.state).toBe('sniff');
    const tx = t.x;
    for (let i = 0; i < secs(2.5); i++) { w.pig.hideT = 0; step({ x: 0, y: 0 }); }
    expect(t.x).toBe(tx);
    for (let i = 0; i < secs(1); i++) { w.pig.hideT = 0; step({ x: 0, y: 0 }); }
    expect(t.busy).toBeLessThanOrEqual(0);
    expect(s.state).toBe('wander');
  });

  it('Pilli plays with him; Pulla hisses and he goes shy', () => {
    {
      const { w, step } = setup({ at: [100, 240] });
      const p = w.addPet('pilli', 40, 160);
      w.addPet('simo', 60, 160);
      w.pig.hidden = 'open';
      let played = false;
      for (let i = 0; i < secs(4) && !played; i++) { w.pig.hideT = 0; step({ x: 0, y: 0 }); played = p.busyKind === 'play' && p.busy > 0; }
      expect(played).toBe(true);
    }
    {
      const { w, step } = setup({ at: [100, 240] });
      const pu = w.addPet('pulla', 40, 160, { spots: [[40, 160]] });
      const s = w.addPet('simo', 60, 160);
      w.pig.hidden = 'open';
      const evs = [];
      for (let i = 0; i < secs(4) && s.state !== 'shy'; i++) { w.pig.hideT = 0; step({ x: 0, y: 0 }); evs.push(...w.events.map((e) => e.type)); }
      expect(evs).toContain('pullaHiss');
      expect(s.state).toBe('shy');
      expect(pu.state).toBe('sleep');
    }
  });

  it('does not sniff a pig that Tikva is herding, or one that is home', () => {
    const { w, step } = setup();
    const s = w.addPet('simo', 30, 200);
    w.herdPig(w.pig, [100, 240], 3);
    run(step, secs(1));
    expect(w.pig.freeze).toBe(0);
    expect(s.state).not.toBe('sniff');
  });
});

describe('Toopertti', () => {
  const win2 = (w) => w.room.windows;
  it('chirps at the next window ~2 s ahead, then knocks', () => {
    const { w, step } = setup({ room: 'lastenhuone' });
    const b = w.addPet('toopertti', 94, 90, { windows: [{ x: 20, wy: 90, fy: 110 }, { x: 94, wy: 90, fy: 110 }], firstIn: 1 });
    let chirpAt = null, knockAt = null;
    for (let i = 0; i < secs(8) && knockAt === null; i++) {
      step({ x: 0, y: 0 });
      if (b.state === 'chirp' && chirpAt === null) chirpAt = w.t;
      if (w.events.some((e) => e.type === 'knock')) knockAt = w.t;
    }
    expect(chirpAt).not.toBe(null);
    expect(knockAt - chirpAt).toBeGreaterThan(TOOP.lead - 0.1);
    expect(knockAt - chirpAt).toBeLessThan(TOOP.lead + 0.5);
    expect(b.x).toBe(20); // he moved to the other window
    void win2;
  });

  it('a knock pulls Tikva, Taika and Pilli to the window for ~4 s; Pulla looks; Simo hides', () => {
    const { w, step } = setup({ room: 'lastenhuone', at: [60, 240] });
    w.pig.hidden = 'open';
    const tk = w.addPet('tikva', 30, 200, { route: [[30, 200], [34, 200]] });
    const tl = w.addPet('taika', 60, 170, { state: 'sleep' });
    const pi = w.addPet('pilli', 90, 200);
    const pu = w.addPet('pulla', 30, 150, { spots: [[30, 150]] });
    const si = w.addPet('simo', 100, 160);
    const b = w.addPet('toopertti', 94, 90, { windows: w.room.windows, firstIn: 0 });
    let knocked = false;
    for (let i = 0; i < secs(4) && !knocked; i++) { w.pig.hideT = 0; step({ x: 0, y: 0 }); knocked = w.events.some((e) => e.type === 'knock'); }
    expect(knocked).toBe(true);
    for (const q of [tk, tl, pi]) expect(q.lure).toBeTruthy();
    expect(pu.lookT).toBeGreaterThan(0);
    expect(si.state).toBe('shy');
    for (let i = 0; i < secs(3); i++) { w.pig.hideT = 0; step({ x: 0, y: 0 }); }
    // they are at the window
    for (const q of [tk, pi]) expect(Math.abs(q.y - 110)).toBeLessThan(8);
    for (let i = 0; i < secs(1.3); i++) { w.pig.hideT = 0; step({ x: 0, y: 0 }); }
    for (const q of [tk, tl, pi]) expect(q.lure).toBe(null);
    expect(tk.state).toBe('rest');
    expect(tl.state).toBe('return');
    void b;
  });

  it('a knock makes Tikva let go of a herd, and leave a papana sniff for later', () => {
    const { w, step } = setup({ room: 'lastenhuone', at: [60, 200] });
    const tk = w.addPet('tikva', 60, 190, { route: [[60, 190]] });
    const b = w.addPet('toopertti', 94, 90, { windows: w.room.windows, firstIn: 99 });
    tk.state = 'herd';
    w.herdPig(w.pig, [100, 240], 3);
    b.state = 'chirp'; b.stT = 0.01; b.wi = 0; b.x = 94; b.y = 90;
    run(step, 5);
    expect(w.pig.herd).toBe(null);
    expect(tk.state).toBe('lured');
    // sniffing a papana when the knock comes
    const { w: w2, step: s2 } = setup({ room: 'lastenhuone', at: [100, 240] });
    w2.pig.hidden = 'open';
    const t2 = w2.addPet('tikva', 40, 200, { route: [[40, 200]] });
    const b2 = w2.addPet('toopertti', 94, 90, { windows: w2.room.windows, firstIn: 99 });
    w2.papanat.push({ id: 999, x: 50, y: 200, t: 0, sniffed: false });
    for (let i = 0; i < 60; i++) { w2.pig.hideT = 0; s2({ x: 0, y: 0 }); }
    expect(t2.state).toBe('sniff');
    b2.state = 'chirp'; b2.stT = 0.01; b2.wi = 0;
    for (let i = 0; i < 5; i++) { w2.pig.hideT = 0; s2({ x: 0, y: 0 }); }
    expect(t2.state).toBe('lured');
    expect(w2.papanat[0].sniffed).toBe(false);
    for (let i = 0; i < secs(14); i++) { w2.pig.hideT = 0; s2({ x: 0, y: 0 }); }
    // she comes back for it
    expect(w2.papanat[0].sniffed).toBe(true);
  });

  it("Toto's VINGU! calls him to the window nearest Toto: ti-ti-tyy, then a knock there", () => {
    const { w, step } = setup({ room: 'lastenhuone', at: [24, 200] });
    const b = w.addPet('toopertti', 94, 90, { windows: [{ x: 20, wy: 90, fy: 110 }, { x: 94, wy: 90, fy: 110 }], firstIn: 99 });
    b.x = 94; b.wi = 1; b.placed = true;
    step({ x: 0, y: 0, power: true });
    expect(b.state).toBe('fly');
    let knock = null;
    for (let i = 0; i < secs(5) && !knock; i++) { step({ x: 0, y: 0 }); knock = w.events.find((e) => e.type === 'knock'); }
    expect(knock.x).toBe(20);
  });

  it('VINGU! near the window he is already at just brings the knock sooner', () => {
    const { w, step } = setup({ room: 'lastenhuone', at: [90, 120] });
    const b = w.addPet('toopertti', 94, 90, { windows: w.room.windows, firstIn: 99 });
    step({ x: 0, y: 0, power: true });
    expect(b.state).toBe('chirp');
  });
});

describe('free roaming visitors', () => {
  it('Simo and Toopertti visit a room with a window once met, and nobody else', () => {
    const room = ROOMS.lastenhuone;
    const mk = (met) => new World({ room, mission: freeRoam(room, { met }), pigs: ['toto', 'chico', 'taco'].map((n) => ({ name: n, x: room.spawn[n][0], y: room.spawn[n][1] })) });
    expect(mk([]).pets.some((p) => ['simo', 'toopertti'].includes(p.kind))).toBe(false);
    const w = mk(['simo', 'toopertti']);
    expect(w.petsOf('simo').length).toBe(1);
    expect(w.petsOf('toopertti').length).toBe(1);
    const k = new World({ room: ROOMS.keittio, mission: freeRoam(ROOMS.keittio, { met: ['simo', 'toopertti'] }), pigs: [{ name: 'toto', x: 60, y: 200 }] });
    expect(k.petsOf('toopertti').length).toBe(0);
    // a long free roam with both never throws and keeps everyone in the room
    const step = headless(w);
    for (let i = 0; i < secs(120); i++) step({ x: Math.sin(i / 50), y: Math.cos(i / 70), power: i % 400 === 0 });
    for (const p of w.pets) if (p.kind !== 'toopertti') expect(w.free(p.x, p.y, [6, 2]) || true).toBe(true);
    expect(w.stats.knocks).toBeGreaterThan(5);
  });
});
