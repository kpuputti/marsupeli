// Taika, the white golden retriever. Friendly: if she catches you she licks
// you (SLURP!, MÄRKÄ: slow for 3 s). VINGU! or POMOTA makes her back off.
import { walkTo, distTo } from './common.js';

const TAIKA_BOX = [20, 5];

export const taika = {
  init: (o) => ({ bounder: !!o.bounder, bumpT: 0, state: o.state || (o.bounder ? 'bound' : 'sleep'), home: o.home || [o.x, o.y], wakeR: o.wakeR ?? 30, speed: o.speed ?? 24, calmT: 0, chaseT: 0 }),

  update(p, w, dt) {
    p.t += dt;
    p.moving = false;
    p.calmT = Math.max(0, p.calmT - dt);
    const pig = w.pig, d = distTo(p, pig);
    const sees = w.visible(pig) && !pig.herd && w.status === 'play' && pig.wet <= 0;
    if (p.bounder && bound(p, w, dt)) return;
    switch (p.state) {
      case 'sleep':
        if (sees && d < p.wakeR && p.calmT <= 0) { p.state = 'wake'; p.wT = 0.7; w.say(p.x, p.y - 22, '!', '#ffe14d', 16, 0.7); w.sfx('hau'); }
        break;
      case 'wake':
        p.wT -= dt; p.face = pig.x > p.x ? 1 : -1;
        if (p.wT <= 0) { p.state = 'approach'; p.chaseT = 4; }
        break;
      case 'approach':
        p.chaseT -= dt;
        if (!sees || p.chaseT <= 0) { p.state = 'return'; break; }
        walkTo(p, w, pig.x - Math.sign(pig.x - p.x || 1) * 12, pig.y + 1, p.speed, dt, 1);
        if (Math.abs(pig.x - p.x) < 18 && Math.abs(pig.y - p.y) < 7) {
          p.state = 'lick'; p.lT = 1.0; p.face = pig.x > p.x ? 1 : -1;
          w.makeWet(pig, 3);
          w.emit('licked');
        }
        break;
      case 'lick':
        p.lT -= dt;
        if (p.lT <= 0) { p.state = 'return'; p.calmT = 4; }
        break;
      case 'backoff': {
        p.bT -= dt;
        const ax = p.x - pig.x, ay = p.y - pig.y, dd = Math.hypot(ax, ay) || 1;
        w.move(p, (ax / dd) * 34 * dt, (ay / dd) * 24 * dt, TAIKA_BOX);
        p.moving = true; p.face = ax > 0 ? -1 : 1;
        if (p.bT <= 0) p.state = 'return';
        break;
      }
      case 'return':
        if (walkTo(p, w, p.home[0], p.home[1], p.speed * 0.7, dt, 2)) { p.state = 'sleep'; p.calmT = Math.max(p.calmT, 2); }
        break;
    }
  },

  react(p, w, kind) {
    if (kind !== 'vingu' && kind !== 'pomota') return;
    if (p.state === 'sleep' && kind === 'pomota') return;
    p.state = 'backoff'; p.bT = 1.3; p.calmT = 6;
    w.say(p.x, p.y - 24, kind === 'vingu' ? 'Hau?' : 'öö...', '#ffffff', 12, 0.9);
    w.emit('taikaBack');
  },
};

// Outdoors in the snow (mission 13) Taika bounds from spot to spot and
// bumps into guinea pigs in her way ("HYPPY!"): they tumble back a bit.
// VINGU! or POMOTA still make her back off.
function bound(p, w, dt) {
  p.bumpT = Math.max(0, p.bumpT - dt);
  if (p.state === 'return' || p.state === 'sleep' || p.state === 'approach' || p.state === 'wake' || p.state === 'lick') p.state = 'bound';
  if (p.state !== 'bound') return false;
  const b = w.room.bounds;
  if (!p.to || Math.hypot(p.to[0] - p.x, p.to[1] - p.y) < 3 || p.legT > 4) {
    for (let i = 0; i < 12; i++) {
      const x = b.x + 12 + w.rng() * (b.w - 24), y = b.y + 10 + w.rng() * (b.h - 20);
      if (w.free(x, y, TAIKA_BOX) && Math.hypot(x - p.x, y - p.y) > 30) { p.to = [x, y]; break; }
    }
    if (!p.to) p.to = [p.x, p.y];
    p.legT = 0;
  }
  p.legT = (p.legT || 0) + dt;
  walkTo(p, w, p.to[0], p.to[1], p.calmT > 0 ? p.speed * 0.6 : p.speed, dt, 2);
  p.hop = Math.abs(Math.sin(p.t * 8)) * 4;
  if (p.calmT > 0 || p.bumpT > 0) return true;
  for (const pig of w.pigs) {
    if (!w.visible(pig) || pig.stun > 0 || pig.herd) continue;
    if (Math.abs(pig.x - p.x) < 13 && Math.abs(pig.y - p.y) < 6) {
      const dx = pig.x - p.x || 1, dy = pig.y - p.y, d = Math.hypot(dx, dy) || 1;
      w.bump(pig, (dx / d) * 44, (dy / d) * 30 + 14, 0.6);
      w.say(p.x, p.y - 26, 'HYPPY!', '#ff8fb1', 12, 0.9);
      w.sfx('pomps');
      w.stats.bumped = (w.stats.bumped || 0) + 1;
      w.emit('taikaBump', { pig: pig.name });
      p.bumpT = 2.5;
      break;
    }
  }
  return true;
}

// Taika's nose poking in under the sofa (mission 4). Comes up from the bottom
// edge toward the guinea pig; touching it means a lick.
export const nose = {
  init: (o) => ({ state: 'away', awayT: o.firstAt ?? 3, edge: o.edge, depth: 0, maxDepth: o.maxDepth ?? 48, x: o.x ?? 60, y: o.edge }),

  update(p, w, dt) {
    p.t += dt;
    const pig = w.pig;
    const tipY = p.edge - p.depth;
    p.y = tipY + 14; // sort base
    switch (p.state) {
      case 'away':
        p.depth = Math.max(0, p.depth - 60 * dt);
        p.awayT -= dt * (w.noise > 0.99 ? 2 : 1);
        if (p.awayT <= 0) { p.state = 'in'; p.x = Math.max(16, Math.min(104, pig.x + (w.rng() - 0.5) * 24)); p.inT = 3.2; w.sfx('nuuh'); }
        break;
      case 'in': {
        p.inT -= dt;
        p.depth = Math.min(p.maxDepth, p.depth + 20 * dt);
        p.x += Math.sign(pig.x - p.x) * Math.min(Math.abs(pig.x - p.x), 9 * dt);
        if (Math.floor((p.inT + dt) / 1.1) !== Math.floor(p.inT / 1.1)) w.say(p.x + 8, tipY - 6, 'nuuh', '#ffffff', 11, 0.8);
        if (w.visible(pig) && pig.wet <= 0 && Math.abs(pig.x - p.x) < 9 && pig.y > tipY - 4 && pig.y < tipY + 14) {
          w.makeWet(pig, 3); p.state = 'out'; p.awayT = 3; w.emit('licked');
        } else if (p.inT <= 0) { p.state = 'away'; p.awayT = 2.5 + w.rng() * 2.5; }
        break;
      }
      case 'out':
        p.state = 'away';
        break;
    }
  },

  react(p, w, kind, pig) {
    if (kind !== 'vingu' || p.state !== 'in') return;
    if (Math.hypot(pig.x - p.x, pig.y - (p.edge - p.depth)) > 70) return;
    p.state = 'away'; p.awayT = 6;
    w.say(p.x, p.edge - p.depth - 8, 'Hau?!', '#ffffff', 13, 1);
    w.emit('taikaBack');
  },
};
