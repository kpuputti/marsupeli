import { describe, it, expect } from 'vitest';
import { load, store, migrate, recordResult, totalHearts, isUnlocked, defaults, KEY, newFriends, addPapana } from '../../game/src/save.js';
import { META as MISSIONS } from '../../game/src/missions/meta.js';

const mem = () => { const d = {}; return { getItem: (k) => d[k] ?? null, setItem: (k, v) => { d[k] = String(v); }, removeItem: (k) => { delete d[k]; }, d }; };
const M = [{ id: 'heinavarkaus', hat: 'pipo', opens: 'keittio' }, { id: 'kurkkuryosto', hat: 'kokki', opens: 'lastenhuone' }];

describe('save', () => {
  it('starts with defaults', () => {
    const s = load(mem());
    expect(s).toEqual(defaults());
    expect(s.hats).toEqual(['fedora']);
    expect(s.wearing.toto).toBe('fedora');
  });
  it('round-trips through storage', () => {
    const st = mem();
    const s = load(st);
    recordResult(s, M[0], 2);
    s.lastPig = 'taco';
    store(s, st);
    expect(JSON.parse(st.d[KEY]).hearts.heinavarkaus).toBe(2);
    expect(load(st)).toEqual(s);
  });
  it('keeps the best hearts and unlocks hat and room once', () => {
    const s = defaults();
    recordResult(s, M[0], 3);
    recordResult(s, M[0], 1);
    expect(s.hearts.heinavarkaus).toBe(3);
    expect(s.hats).toEqual(['fedora', 'pipo']);
    expect(s.rooms).toEqual(['olohuone', 'keittio']);
  });
  it('unlocks missions in order', () => {
    const s = defaults();
    expect(isUnlocked(s, M, 0)).toBe(true);
    expect(isUnlocked(s, M, 1)).toBe(false);
    recordResult(s, M[0], 1);
    expect(isUnlocked(s, M, 1)).toBe(true);
  });
  it('gives the golden hat for all 24 hearts', () => {
    const s = defaults();
    for (let i = 0; i < 8; i++) recordResult(s, { id: `m${i}` }, 3);
    expect(totalHearts(s)).toBe(24);
    expect(s.hats).toContain('kulta');
  });
  it('survives broken or old data', () => {
    const st = mem();
    st.setItem(KEY, '{not json');
    expect(load(st)).toEqual(defaults());
    const s = migrate({ hearts: { heinavarkaus: 7, kurkkuryosto: 'x' }, hats: ['pipo'], wearing: { taco: 'kruunu' }, lastPig: 'dog' });
    expect(s.hearts).toEqual({ heinavarkaus: 3, kurkkuryosto: 0 });
    expect(s.hats).toEqual(['fedora', 'pipo']);
    expect(s.wearing.taco).toBe(null);
    expect(s.lastPig).toBe('toto');
    expect(s.version).toBe(2);
  });
  it('drops unknown hats, rooms and missions, and keeps a hat taken off', () => {
    const s = migrate({ hats: ['fedora', 'pipo', 'sombrero'], wearing: { toto: null, chico: 'sombrero', taco: 'pipo', bob: 'pipo' }, rooms: ['olohuone', 'avaruus'], hearts: { heinavarkaus: 3, vanha: 3 } });
    expect(s.hats).toEqual(['fedora', 'pipo']);
    expect(s.wearing).toEqual({ toto: null, chico: null, taco: 'pipo' });
    // the played mission's room comes back even if the list lost it
    expect(s.rooms).toEqual(['olohuone', 'keittio']);
    expect(s.hearts).toEqual({ heinavarkaus: 3 });
  });

  it('works without storage', () => {
    expect(load(null)).toEqual(defaults());
    expect(store(defaults(), { setItem() { throw new Error('full'); } })).toBe(false);
  });
});

// A real save from a kid who finished chapter 1 with all 24 hearts (v1, before chapter 2).
const CH1_DONE = {
  version: 1,
  hearts: { heinavarkaus: 3, kurkkuryosto: 3, kultainenporkkana: 3, sohvanalla: 3, ovikello: 3, leikkitunti: 3, voikukkajahti: 3, kotiin: 3 },
  hats: ['fedora', 'pipo', 'kokki', 'merirosvo', 'lippis', 'synttari', 'seppele', 'kruunu', 'tonttu', 'kulta'],
  wearing: { toto: 'kulta', chico: 'kruunu', taco: 'tonttu' },
  rooms: ['olohuone', 'keittio', 'lastenhuone', 'sohvanalus', 'eteinen', 'makuuhuone', 'piha', 'talo', 'sauna'],
  lastPig: 'taco',
  sound: false,
  seen: { a2hsClosed: true },
};

describe('save v2', () => {
  it('loads a chapter-1-complete v1 save with everything intact', () => {
    const st = mem();
    st.setItem(KEY, JSON.stringify(CH1_DONE));
    const s = load(st);
    expect(s.version).toBe(2);
    expect(s.hearts).toEqual(CH1_DONE.hearts);
    expect(totalHearts(s)).toBe(24);
    for (const h of CH1_DONE.hats) expect(s.hats).toContain(h);
    expect(s.hats).not.toContain('tahti');
    expect(s.wearing).toEqual(CH1_DONE.wearing);
    for (const r of CH1_DONE.rooms) expect(s.rooms).toContain(r);
    // mission 8 also opens the glass veranda: chapter 2 is open
    expect(s.rooms).toContain('lasikuisti');
    expect(s.lastPig).toBe('taco');
    expect(s.sound).toBe(false);
    expect(s.seen.a2hsClosed).toBe(true);
    // everyone from chapter 1 is met (no pop-ups for old friends), nobody new yet
    expect([...s.met].sort()).toEqual(['pilli', 'pulla', 'taika', 'tikva']);
    expect(newFriends(s, MISSIONS.find((m) => m.id === 'heinavarkaus'))).toEqual([]);
    expect(newFriends(s, MISSIONS.find((m) => m.id === 'koputus'))).toEqual(['toopertti']);
    expect(newFriends(s, MISSIONS.find((m) => m.id === 'nuuskija'))).toEqual(['simo']);
    expect(s.papanat).toEqual({ total: 0, rooms: {} });
    // chapter 2's first mission is open
    expect(isUnlocked(s, MISSIONS, 8)).toBe(true);
    expect(isUnlocked(s, MISSIONS, 9)).toBe(false);
    // and it stays the same after a save and load
    store(s, st);
    expect(load(st)).toEqual(s);
  });
  it('keeps chapter 2 locked until mission 8 has a heart', () => {
    const s = migrate({ hearts: { heinavarkaus: 3, kurkkuryosto: 2, kultainenporkkana: 1, sohvanalla: 1, ovikello: 1, leikkitunti: 1, voikukkajahti: 1 } });
    expect(isUnlocked(s, MISSIONS, 7)).toBe(true);
    expect(isUnlocked(s, MISSIONS, 8)).toBe(false);
    expect(s.rooms).not.toContain('lasikuisti');
    recordResult(s, MISSIONS[7], 1);
    expect(isUnlocked(s, MISSIONS, 8)).toBe(true);
    expect(s.rooms).toContain('lasikuisti');
    expect(s.rooms).toContain('sauna');
  });
  it('fills met from the missions played in a partial save', () => {
    expect(migrate({ hearts: { heinavarkaus: 1 } }).met.sort()).toEqual(['pulla', 'tikva']);
    expect(migrate({ hearts: { heinavarkaus: 1, kurkkuryosto: 1, kultainenporkkana: 2 } }).met.sort()).toEqual(['pilli', 'pulla', 'tikva']);
    expect(migrate({}).met).toEqual([]);
    // a met list is kept and cleaned
    expect(migrate({ met: ['simo', 'godzilla', 'toto'] }).met).toEqual(['simo']);
  });
  it('golden hat at 24 hearts, golden star at all 48', () => {
    const s = defaults();
    MISSIONS.slice(0, 8).forEach((m) => recordResult(s, m, 3));
    expect(s.hats).toContain('kulta');
    expect(s.hats).not.toContain('tahti');
    MISSIONS.slice(8).forEach((m) => recordResult(s, m, 2));
    expect(totalHearts(s)).toBe(40);
    expect(s.hats).not.toContain('tahti');
    MISSIONS.slice(8).forEach((m) => recordResult(s, m, 3));
    expect(totalHearts(s)).toBe(48);
    expect(s.hats).toContain('tahti');
    for (const m of MISSIONS) expect(s.hats).toContain(m.hat);
    expect(s.met.length).toBe(6);
  });
  it('counts papanat, keeps room records and gives the secret crown at 1000', () => {
    const s = defaults();
    let got = false;
    for (let i = 1; i <= 999; i++) got = addPapana(s, 'olohuone', i) || got;
    expect(got).toBe(false);
    expect(s.papanat.rooms.olohuone).toBe(999);
    addPapana(s, 'olohuone', 5);
    expect(s.papanat.rooms.olohuone).toBe(999);
    expect(s.hats).toContain('papanakruunu');
    expect(s.papanat.total).toBe(1000);
    expect(addPapana(s, 'keittio', 1)).toBe(false);
  });
  it('survives odd and broken v2 data', () => {
    const odd = [
      null, 42, 'save', [], { version: 99 }, { hearts: null, hats: 'fedora', rooms: {}, met: 'simo', papanat: [] },
      { papanat: { total: -5, rooms: { olohuone: 'lots', mars: 3, keittio: 12.7 } } },
      { papanat: { total: 1e12 } }, { wearing: [], seen: [], lastPig: null, sound: 'no' },
      { hearts: { kotiin: '2', koputus: Infinity, jouluaamu: -1 } },
    ];
    for (const raw of odd) {
      const s = migrate(raw);
      expect(s.version).toBe(2);
      expect(Array.isArray(s.met)).toBe(true);
      expect(Number.isFinite(s.papanat.total)).toBe(true);
      expect(s.hats[0]).toBe('fedora');
      expect(JSON.parse(JSON.stringify(s))).toEqual(s);
    }
    expect(migrate(odd[6]).papanat).toEqual({ total: 0, rooms: { olohuone: 0, keittio: 12 } });
    expect(migrate(odd[9]).hearts).toEqual({ kotiin: 2, koputus: 3, jouluaamu: 0 });
    expect(migrate(odd[9]).rooms).toContain('lasikuisti');
  });

  it('a worn golden hat stays on even if the hat list lost it', () => {
    const hearts = Object.fromEntries(MISSIONS.map((m) => [m.id, 3]));
    const s = migrate({ version: 2, hearts, hats: [], wearing: { toto: 'tahti', chico: 'kulta', taco: null } });
    expect(s.wearing).toEqual({ toto: 'tahti', chico: 'kulta', taco: null });
  });
});
