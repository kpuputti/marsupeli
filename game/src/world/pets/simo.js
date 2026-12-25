// Simo, the Brazilian terrier (chapter 2). Curious but shy: walks up to the
// nearest animal he hasn't sniffed in the last ~8 s (guinea pigs and pets;
// papanat don't interest him).
//   - sniffing a guinea pig freezes it 2 s ("nuuh nuuh"), then he trails it ~3 s
//   - sniffing Tikva or Taika: both stop ~3 s; Pilli plays with him ~3 s
//   - Pulla hisses ("SSSH!") and he goes shy
//   - shy (VINGU!, POMOTA, Pulla's hiss, a Toopertti knock): runs to the
//     nearest hide spot and peeks out for ~5 s
//   - loses interest in a hidden guinea pig
//   - never freezes a pig twice in a row without a 4 s gap (no freeze-lock)
import { walkTo, distTo } from './common.js';

export const SIMO = { freeze: 2, trail: 3, memory: 8, gap: 4, shy: 5, petBusy: 3 };
// pet states in which Simo can walk up and sniff them
const CALM = { tikva: ['patrol', 'rest', 'alert'], taika: ['sleep', 'return'], pilli: ['idle', 'rest'], pulla: ['sleep'] };

const key = (e) => (e.kind === 'pig' ? `pig:${e.name}` : `pet:${e.id}`);

export const simo = {
  init: (o) => ({
    state: 'wander', speed: o.speed ?? 30, home: o.home || [o.x ?? 60, o.y ?? 160], memory: {}, freezeAt: -99,
    shyT: 0, wanderT: 0, wanderTo: null, target: null, sniffT: 0, seekT: 0, sniffPets: o.sniffPets !== false,
  }),

  update(p, w, dt) {
    p.t += dt;
    p.moving = false;
    // a guinea pig hiding near him: he loses interest in it for a while
    for (const pig of w.pigs) if (pig.hidden && distTo(p, pig) < 50) p.memory[key(pig)] = w.t;
    switch (p.state) {
      case 'wander': {
        p.wanderT -= dt;
        if (p.wanderT <= 0) {
          p.wanderT = 0.5;
          const t = pickTarget(p, w);
          if (t) { p.state = 'seek'; p.target = t; p.seekT = 0; break; }
          if (!p.wanderTo || Math.hypot(p.wanderTo[0] - p.x, p.wanderTo[1] - p.y) < 3) {
            const b = w.room.bounds;
            // a free spot (one inside furniture can never be reached)
            p.wanderTo = null; p.wanderAge = 0;
            for (let i = 0; i < 8 && !p.wanderTo; i++) {
              const x = b.x + 10 + w.rng() * (b.w - 20), y = b.y + 10 + w.rng() * (b.h - 20);
              if (w.free(x, y, [14, 4])) p.wanderTo = [x, y];
            }
          }
          // and never stand pushing at one spot for long
          p.wanderAge = (p.wanderAge || 0) + 0.5;
          if (p.wanderAge > 4) p.wanderTo = null;
        }
        if (p.wanderTo && walkTo(p, w, p.wanderTo[0], p.wanderTo[1], p.speed * 0.5, dt, 3)) p.wanderTo = null;
        break;
      }
      case 'seek': {
        const t = p.target;
        p.seekT += dt;
        if (!stillGood(p, w, t)) {
          if (t.kind === 'pig' && t.hidden) w.say(p.x, p.y - 22, '?', '#ffffff', 13, 0.7);
          forget(p, w, t);
          break;
        }
        if (p.seekT > 8) { forget(p, w, t); break; }
        // pets are bigger and often lie on something solid: sniff from a bit further
        const near = t.kind === 'pig' ? 12 : 26;
        if (distTo(p, t) < near) { startSniff(p, w, t); break; }
        walkTo(p, w, t.x - Math.sign(t.x - p.x || 1) * (near - 8), t.y + 1, p.speed, dt, 2);
        break;
      }
      case 'sniff': {
        const t = p.target;
        p.sniffT -= dt;
        if (t) p.face = t.x > p.x ? 1 : -1;
        const k = Math.floor(p.sniffT / 0.8);
        if (k !== p.lastSay && p.sniffT > 0.2) { p.lastSay = k; w.say(p.x + p.face * 10, p.y - 20 - (k % 2) * 4, 'nuuh', '#ffe14d', 11, 0.8); }
        if (p.sniffT <= 0) {
          if (t?.kind === 'pig' && !t.hidden && !t.home) { p.state = 'trail'; p.trailT = SIMO.trail; }
          else done(p, w);
        }
        break;
      }
      case 'trail': {
        // follows the guinea pig a while, tail wagging, but never freezes it again
        const t = p.target;
        p.trailT -= dt;
        if (!t || t.hidden || t.home || p.trailT <= 0) { if (t?.hidden) w.say(p.x, p.y - 22, '?', '#ffffff', 13, 0.7); done(p, w); break; }
        if (distTo(p, t) > 18) walkTo(p, w, t.x - (t.face || 1) * 16, t.y, p.speed * 1.1, dt, 3);
        else p.face = t.x > p.x ? 1 : -1;
        break;
      }
      case 'play': {
        // Pilli and Simo bounce around each other
        p.sniffT -= dt;
        p.hop = Math.abs(Math.sin(p.t * 9)) * 3;
        p.face = Math.sin(p.t * 3) > 0 ? 1 : -1;
        if (p.sniffT <= 0) { p.hop = 0; done(p, w); }
        break;
      }
      case 'shy': {
        p.shyT -= dt;
        const s = p.hideAt;
        if (s && !p.hiding) {
          if (walkTo(p, w, s[0], s[1], p.speed * 1.7, dt, 3) || p.shyT < SIMO.shy - 2.5) { p.hiding = true; w.say(p.x, p.y - 16, 'vink...', '#c9bfff', 10, 0.9); }
        }
        if (p.hiding && Math.floor((p.shyT + dt) / 1.6) !== Math.floor(p.shyT / 1.6)) p.peek = !p.peek;
        if (p.shyT <= 0) { p.state = 'wander'; p.hiding = false; p.peek = false; p.wanderT = 1; }
        break;
      }
    }
  },

  react(p, w, kind) {
    if (kind === 'vingu' || kind === 'pomota') goShy(p, w, kind === 'vingu' ? 'Vink!' : 'iik...');
  },
};

export function goShy(p, w, text = 'vink!') {
  // a pig he was freezing can go at once
  if (p.state === 'sniff' && p.target?.kind === 'pig') p.target.freeze = 0;
  if ((p.state === 'sniff' || p.state === 'play') && p.target?.kind !== 'pig' && p.target) p.target.busy = 0;
  const wasHiding = p.state === 'shy' && p.hiding;
  p.state = 'shy';
  p.shyT = SIMO.shy;
  p.target = null;
  if (!wasHiding) { p.hiding = false; p.hideAt = hideSpot(p, w); }
  p.peek = false;
  w.say(p.x, p.y - 22, text, '#c9bfff', 11, 0.9);
  w.sfx('vinku');
  w.emit('simoShy');
}

// the nearest hide spot (room.simoHides, or shadows, or a corner)
function hideSpot(p, w) {
  const room = w.room;
  const spots = room.simoHides || room.hides?.filter((h) => h.kind === 'shadow').map((h) => [h.x + h.w / 2, h.y + h.h - 1]) || [];
  const b = room.bounds;
  const all = spots.length ? spots : [[b.x + 8, b.y + 4], [b.x + b.w - 8, b.y + 4]];
  return all.reduce((best, s) => (Math.hypot(s[0] - p.x, s[1] - p.y) < Math.hypot(best[0] - p.x, best[1] - p.y) ? s : best));
}

function canSniffPig(p, w, pig) {
  return !pig.home && w.visible(pig) && !pig.herd && !(pig.freeze > 0) && w.t >= p.freezeAt;
}
function canSniffPet(p, q) {
  return p.sniffPets && q !== p && !q.gone && !q.lure && !(q.busy > 0) && CALM[q.kind]?.includes(q.state);
}
function fresh(p, w, e) { const m = p.memory[key(e)]; return m === undefined || w.t - m > SIMO.memory; }

function pickTarget(p, w) {
  let best = null, bd = 1e9;
  const consider = (e) => { const d = distTo(p, e); if (d < bd && fresh(p, w, e)) { bd = d; best = e; } };
  for (const pig of w.pigs) if (canSniffPig(p, w, pig)) consider(pig);
  for (const q of w.pets) if (canSniffPet(p, q)) consider(q);
  return best;
}
function stillGood(p, w, t) {
  if (!t) return false;
  return t.kind === 'pig' ? canSniffPig(p, w, t) : canSniffPet(p, t);
}
function forget(p, w, t) {
  if (t) p.memory[key(t)] = w.t;
  p.target = null; p.state = 'wander'; p.wanderT = 0.6;
}
function done(p, w) { forget(p, w, p.target); }

function startSniff(p, w, t) {
  p.state = 'sniff';
  p.lastSay = null;
  p.face = t.x > p.x ? 1 : -1;
  w.sfx('nuuski');
  if (t.kind === 'pig') {
    p.sniffT = SIMO.freeze;
    t.freeze = SIMO.freeze;
    t.moving = false;
    p.freezeAt = w.t + SIMO.freeze + SIMO.gap;
    w.stats.sniffed = (w.stats.sniffed || 0) + 1;
    w.say(t.x, t.y - 22, '!', '#ffffff', 15, 0.7);
    w.emit('simoSniff', { pig: t.name });
    return;
  }
  if (t.kind === 'pulla') {
    // Pulla hisses and Simo is off
    t.hissT = 1.2;
    w.say(t.x, t.y - 20, 'SSSH!', '#ff5d5d', 14, 1.1);
    w.sfx('sahina');
    w.emit('pullaHiss');
    p.memory[key(t)] = w.t;
    goShy(p, w, 'vink!');
    return;
  }
  p.sniffT = SIMO.petBusy;
  t.busy = SIMO.petBusy;
  t.busyKind = t.kind === 'pilli' ? 'play' : 'sniff';
  t.busyWith = p.id;
  if (t.kind === 'pilli') { p.state = 'play'; w.say(t.x, t.y - 24, 'Leikitään!', '#f29ad0', 11, 1); w.sfx('miau'); }
  else w.say(t.x, t.y - 26, 'nuuh?', '#ffffff', 11, 0.9);
  w.emit('simoMeets', { kind: t.kind });
}
