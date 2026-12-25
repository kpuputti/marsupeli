// Progress saved in localStorage under "marsupeli-save" (shape from the storyboard).
// The key keeps the game's old name so existing saves still load.
// v2 (chapter 2) adds `met` (pets met) and `papanat` (papana stats).
import { META, ROOM_NAMES, CHARS, PET_IDS, GOLD_HEARTS, ALL_HEARTS, PAPANA_CROWN, opensOf } from './missions/meta.js';
export const KEY = 'marsupeli-save';
export const VERSION = 2;
export { ALL_HEARTS, GOLD_HEARTS };

export const defaults = () => ({
  version: VERSION,
  hearts: {},
  hats: ['fedora'],
  wearing: { toto: 'fedora', chico: null, taco: null },
  rooms: ['olohuone'],
  met: [],
  papanat: { total: 0, rooms: {} },
  lastPig: 'toto',
  sound: true,
  seen: {},
});

// ids an old or hand-edited save may only contain
const MISSION_IDS = new Set(META.map((m) => m.id));
export const HAT_IDS = new Set(['fedora', ...META.map((m) => m.hat), 'kulta', 'tahti', 'papanakruunu']);
const ROOM_IDS = new Set(Object.keys(ROOM_NAMES));
const PIGS = ['toto', 'chico', 'taco'];

const store_ = () => { try { return globalThis.localStorage; } catch { return null; } };
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : null);
const count = (v) => { const n = Math.floor(+v); return Number.isFinite(n) && n > 0 ? Math.min(n, 1e9) : 0; };

// pets met by the missions already played: a pet counts as met when a
// mission at or after the one that introduces it has hearts
export function metFromHearts(hearts) {
  const best = Math.max(0, ...META.filter((m) => (hearts[m.id] || 0) > 0).map((m) => m.n));
  return CHARS.filter((c) => c.met > 0 && c.met <= best).map((c) => c.id);
}

export function migrate(raw) {
  const d = defaults();
  raw = obj(raw);
  if (!raw) return d;
  const s = { ...d, ...raw };
  s.version = VERSION;
  s.hearts = obj(s.hearts) ? { ...s.hearts } : {};
  for (const k of Object.keys(s.hearts)) {
    if (MISSION_IDS.has(k)) s.hearts[k] = Math.max(0, Math.min(3, Math.round(+s.hearts[k] || 0)));
    else delete s.hearts[k];
  }
  // everything a played mission gives is kept, even if the list lost it
  const played = META.filter((m) => s.hearts[m.id] > 0);
  s.hats = Array.isArray(s.hats) ? s.hats.filter((h) => HAT_IDS.has(h)) : [];
  s.rooms = Array.isArray(s.rooms) ? s.rooms.filter((r) => ROOM_IDS.has(r)) : [];
  s.hats = [...new Set(['fedora', ...s.hats, ...played.map((m) => m.hat)])];
  s.rooms = [...new Set(['olohuone', ...s.rooms, ...played.flatMap(opensOf)])];
  // v1 saves have no `met`: everyone from the played missions is met (no pop-ups for old friends)
  const met = Array.isArray(s.met) ? s.met : [];
  s.met = PET_IDS.filter((id) => met.includes(id) || metFromHearts(s.hearts).includes(id));
  const p = obj(s.papanat) || {};
  const rooms = obj(p.rooms) || {};
  s.papanat = { total: count(p.total), rooms: Object.fromEntries(Object.keys(rooms).filter((r) => ROOM_IDS.has(r)).map((r) => [r, count(rooms[r])])) };
  if (!PIGS.includes(s.lastPig)) s.lastPig = 'toto';
  s.sound = s.sound !== false;
  s.seen = obj(s.seen) || {};
  goldHats(s);
  // after the gold hats: a worn golden hat stays on even if the list lost it
  const wearing = obj(s.wearing) || {};
  s.wearing = Object.fromEntries(PIGS.map((n) => [n, n in wearing ? wearing[n] : d.wearing[n]]));
  for (const k of PIGS) if (s.wearing[k] && !s.hats.includes(s.wearing[k])) s.wearing[k] = null;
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

// golden hat at 24 hearts, golden star at all 48, papana crown at 1000 papanat
function goldHats(s) {
  const t = totalHearts(s);
  const add = (h) => { if (!s.hats.includes(h)) s.hats.push(h); };
  if (t >= GOLD_HEARTS) add('kulta');
  if (t >= ALL_HEARTS) add('tahti');
  if ((s.papanat?.total || 0) >= PAPANA_CROWN) add('papanakruunu');
}

// mission: {id, hat, opens}. Hearts keep the best try.
export function recordResult(s, mission, hearts) {
  s.hearts[mission.id] = Math.max(s.hearts[mission.id] || 0, Math.max(1, Math.min(3, hearts)));
  if (mission.hat && !s.hats.includes(mission.hat)) s.hats.push(mission.hat);
  for (const r of opensOf(mission)) if (!s.rooms.includes(r)) s.rooms.push(r);
  if (s.met) meet(s, metFromHearts(s.hearts));
  goldHats(s);
  return s;
}

// a papana dropped in free roaming (or a mission): counts toward the total,
// and `visit` (papanat this visit) can set the room's record
export function addPapana(s, room, visit) {
  s.papanat.total = Math.min(1e9, s.papanat.total + 1);
  if (room && ROOM_IDS.has(room) && visit > (s.papanat.rooms[room] || 0)) s.papanat.rooms[room] = visit;
  const had = s.hats.includes('papanakruunu');
  goldHats(s);
  return !had && s.hats.includes('papanakruunu');
}

export const snapshotUnlocks = (s) => ({ hats: [...s.hats], rooms: [...s.rooms] });

// mission i (0-based) is open when the one before it has at least one heart
export const isUnlocked = (s, missions, i) => i === 0 || (s.hearts[missions[i - 1].id] || 0) > 0;

// pets in a mission that haven't been met yet (for the "new friend" card)
export function newFriends(s, mission) {
  return CHARS.filter((c) => c.met === mission.n && !s.met.includes(c.id)).map((c) => c.id);
}
export function meet(s, ids) {
  for (const id of ids) if (PET_IDS.includes(id) && !s.met.includes(id)) s.met.push(id);
}

export function reset(storage = store_()) {
  try { storage?.removeItem(KEY); } catch { /* ignore */ }
  return defaults();
}
