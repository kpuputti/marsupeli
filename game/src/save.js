// Progress saved in localStorage under "marsupeli-save" (shape from the storyboard).
// The key keeps the game's old name so existing saves still load.
import { META, ROOM_NAMES } from './missions/meta.js';
export const KEY = 'marsupeli-save';
export const VERSION = 1;
export const ALL_HEARTS = 24;

export const defaults = () => ({
  version: VERSION,
  hearts: {},
  hats: ['fedora'],
  wearing: { toto: 'fedora', chico: null, taco: null },
  rooms: ['olohuone'],
  lastPig: 'toto',
  sound: true,
  seen: {},
});

// ids an old or hand-edited save may only contain
const MISSION_IDS = new Set(META.map((m) => m.id));
const HAT_IDS = new Set(['fedora', 'kulta', ...META.map((m) => m.hat)]);
const ROOM_IDS = new Set(Object.keys(ROOM_NAMES));

const store_ = () => { try { return globalThis.localStorage; } catch { return null; } };

export function migrate(raw) {
  const d = defaults();
  if (!raw || typeof raw !== 'object') return d;
  const s = { ...d, ...raw };
  // future versions: transform here based on raw.version
  s.version = VERSION;
  s.hearts = typeof s.hearts === 'object' && s.hearts ? { ...s.hearts } : {};
  for (const k of Object.keys(s.hearts)) {
    if (MISSION_IDS.has(k)) s.hearts[k] = Math.max(0, Math.min(3, Math.round(+s.hearts[k] || 0)));
    else delete s.hearts[k];
  }
  s.hats = Array.isArray(s.hats) ? [...new Set(['fedora', ...s.hats])].filter((h) => HAT_IDS.has(h)) : d.hats;
  s.rooms = Array.isArray(s.rooms) ? [...new Set(['olohuone', ...s.rooms])].filter((r) => ROOM_IDS.has(r)) : d.rooms;
  const wearing = typeof s.wearing === 'object' && s.wearing ? s.wearing : {};
  s.wearing = Object.fromEntries(Object.keys(d.wearing).map((n) => [n, n in wearing ? wearing[n] : d.wearing[n]]));
  for (const k of Object.keys(s.wearing)) if (s.wearing[k] && !s.hats.includes(s.wearing[k])) s.wearing[k] = null;
  if (!['toto', 'chico', 'taco'].includes(s.lastPig)) s.lastPig = 'toto';
  s.sound = s.sound !== false;
  s.seen = typeof s.seen === 'object' && s.seen ? s.seen : {};
  return s;
}

export function load(storage = store_()) {
  try {
    const txt = storage?.getItem(KEY);
    return migrate(txt ? JSON.parse(txt) : null);
  } catch {
    return defaults();
  }
}

export function store(s, storage = store_()) {
  try { storage?.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; }
}

export const totalHearts = (s) => Object.values(s.hearts).reduce((a, b) => a + b, 0);

// mission: {id, hat, opens}. Hearts keep the best try.
export function recordResult(s, mission, hearts) {
  s.hearts[mission.id] = Math.max(s.hearts[mission.id] || 0, Math.max(1, Math.min(3, hearts)));
  if (mission.hat && !s.hats.includes(mission.hat)) s.hats.push(mission.hat);
  if (mission.opens && !s.rooms.includes(mission.opens)) s.rooms.push(mission.opens);
  if (totalHearts(s) >= ALL_HEARTS && !s.hats.includes('kulta')) s.hats.push('kulta');
  return s;
}

export const snapshotUnlocks = (s) => ({ hats: [...s.hats], rooms: [...s.rooms] });

// mission i (0-based) is open when the one before it has at least one heart
export const isUnlocked = (s, missions, i) => i === 0 || (s.hearts[missions[i - 1].id] || 0) > 0;

export function reset(storage = store_()) {
  try { storage?.removeItem(KEY); } catch { /* ignore */ }
  return defaults();
}
