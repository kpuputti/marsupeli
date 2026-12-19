import { describe, it, expect } from 'vitest';
import { load, store, migrate, recordResult, totalHearts, isUnlocked, defaults, KEY } from '../../game/src/save.js';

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
    expect(s.version).toBe(1);
  });
  it('drops unknown hats, rooms and missions, and keeps a hat taken off', () => {
    const s = migrate({ hats: ['fedora', 'pipo', 'sombrero'], wearing: { toto: null, chico: 'sombrero', taco: 'pipo', bob: 'pipo' }, rooms: ['olohuone', 'kellari'], hearts: { heinavarkaus: 3, vanha: 3 } });
    expect(s.hats).toEqual(['fedora', 'pipo']);
    expect(s.wearing).toEqual({ toto: null, chico: null, taco: 'pipo' });
    expect(s.rooms).toEqual(['olohuone']);
    expect(s.hearts).toEqual({ heinavarkaus: 3 });
  });

  it('works without storage', () => {
    expect(load(null)).toEqual(defaults());
    expect(store(defaults(), { setItem() { throw new Error('full'); } })).toBe(false);
  });
});
