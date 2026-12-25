// Pilli, the calico cat. Active and playful: chases anything that moves,
// pounces ("Leikitään!") and swats her yarn ball after you. VINGU! startles
// her, but then she gets even more excited. POMOTA makes her freeze.
// A yarn ball near her while chasing steals her attention (mission 6).
import { walkTo, distTo } from './common.js';

export const PILLI_BOX = [12, 4];

export const pilli = {
  init: (o) => ({
    state: o.state || 'idle', home: o.home || [o.x ?? 60, o.y ?? 160], range: o.range ?? 40, speed: o.speed ?? 30,
    lurkBoxes: o.lurkBoxes ?? null, box: o.lurkBoxes ? 0 : -1, lurkT: 0, lurkIdle: 0, rustleR: o.rustleR ?? 36, leapR: o.leapR ?? 30,
    swatEvery: o.swatEvery ?? 0, swatT: 2, excitedT: 0, restT: 0, yarn: o.yarn ?? null, lovesYarn: !!o.lovesYarn, yarnReach: o.yarnReach ?? 18, playT: 0,
  }),

  update(p, w, dt) {
    p.t += dt;
    p.moving = false;
    const pig = w.pig;
    p.excitedT = Math.max(0, p.excitedT - dt);
    p.swatT -= dt;
    const yarn = p.yarn ? w.items.find((i) => i.id === p.yarn) : null;
    if (yarn) rollYarn(yarn, w, dt);
    const speed = p.excitedT > 0 ? p.speed * 1.45 : p.speed;
    const d = distTo(p, pig);
    const canSee = w.visible(pig) && !pig.herd && w.status === 'play';
    if (p.lurkBoxes && ambush(p, w, dt, pig, d, canSee)) return;

    switch (p.state) {
      case 'idle': {
        if (Math.hypot(p.x - p.home[0], p.y - p.home[1]) > 2) walkTo(p, w, p.home[0], p.home[1], p.speed * 0.6, dt);
        if (canSee && d < p.range && (pig.moving || p.excitedT > 0)) {
          p.state = 'chase';
          w.say(p.x, p.y - 24, p.excitedT > 0 ? 'LEIKITÄÄN!' : 'Leikitään!', '#f29ad0', 11, 1);
          w.sfx('miau');
        } else if (yarn && p.swatEvery && p.swatT <= 0 && canSee && d < 80 && !yarn.rolling && distTo(p, yarn) < 16) {
          swat(p, w, yarn, pig);
        }
        break;
      }
      case 'chase': {
        if (!canSee || d > p.range * 1.9) { p.state = 'idle'; w.say(p.x, p.y - 22, '?', '#ffffff', 13, 0.6); break; }
        // a yarn ball nearby is even better than a guinea pig
        if (yarn && p.lovesYarn && !yarn.rolling && distTo(p, yarn) < p.yarnReach) { startPlay(p, w, yarn); break; }
        if (yarn && p.swatEvery && p.swatT <= 0 && d > 30 && !yarn.rolling && distTo(p, yarn) < 16) { swat(p, w, yarn, pig); break; }
        walkTo(p, w, pig.x - Math.sign(pig.x - p.x) * 4, pig.y, speed, dt, 1);
        if (d < 9 && pig.stun <= 0) {
          p.state = 'pounce'; p.pounceT = 1.2;
          w.stats.caught++;
          w.bump(pig, Math.sign(pig.x - p.x || 1) * 30, 0, 1.0);
          w.say(p.x, p.y - 24, 'tassu tassu!', '#f29ad0', 11, 1.1);
          w.sfx('miau');
          w.emit('pounce');
        }
        break;
      }
      case 'pounce': {
        p.pounceT -= dt;
        p.face = pig.x > p.x ? 1 : -1;
        if (p.pounceT <= 0) { p.state = 'rest'; p.restT = 2.5; }
        break;
      }
      case 'rest': {
        p.restT -= dt;
        if (!p.lurkBoxes) walkTo(p, w, p.home[0], p.home[1], p.speed * 0.5, dt);
        if (p.restT <= 0) p.state = 'idle';
        break;
      }
      case 'startled': {
        p.stT -= dt;
        const ax = p.x - pig.x, ay = p.y - pig.y, dd = Math.hypot(ax, ay) || 1;
        w.move(p, (ax / dd) * 45 * dt, (ay / dd) * 30 * dt, PILLI_BOX);
        p.moving = true;
        if (p.stT <= 0) { p.state = 'idle'; p.excitedT = 4; }
        break;
      }
      case 'frozen': {
        p.stT -= dt;
        if (p.stT <= 0) { p.state = 'rest'; p.restT = 1.5; }
        break;
      }
      case 'play': {
        // batting the yarn ball around
        p.playT -= dt;
        if (yarn) {
          if (!yarn.rolling && distTo(p, yarn) > 6) walkTo(p, w, yarn.x - 6 * p.face, yarn.y, 34, dt, 2);
          else if (!yarn.rolling && w.rng() < 0.04) {
            const a = w.rng() * Math.PI * 2;
            yarn.vx = Math.cos(a) * 28; yarn.vy = Math.sin(a) * 18; yarn.rolling = true;
            p.face = yarn.vx > 0 ? 1 : -1;
            if (w.rng() < 0.5) w.say(p.x, p.y - 22, w.rng() < 0.5 ? 'tassu!' : 'hihii', '#f29ad0', 10, 0.8);
          }
        }
        if (p.playT <= 0) { p.state = 'rest'; p.restT = 1.0; w.emit('pilliBored'); }
        break;
      }
      case 'sleep': break;
    }
  },

  react(p, w, kind, pig) {
    if (p.state === 'sleep') return;
    if (kind === 'vingu') {
      p.state = 'startled'; p.stT = 0.8;
      w.say(p.x, p.y - 24, 'IIK!', '#ffffff', 13, 0.8);
      w.emit('pilliStartled');
    } else if (kind === 'pomota') {
      if (p.state === 'play') return;
      p.state = 'frozen'; p.stT = 2.0;
      w.say(p.x, p.y - 24, '...', '#ffffff', 13, 1.2);
    } else if (kind === 'piiloudu' && p.state === 'rustle') {
      p.state = 'peek'; p.peekT = 0.8; p.lurking = false;
      w.say(p.x, p.y - 22, '?', '#ffffff', 13, 0.6);
    } else if (kind === 'piiloudu' && p.state === 'chase') {
      p.state = 'idle';
      w.say(p.x, p.y - 22, '?', '#ffffff', 13, 0.6);
    }
    void pig;
  },
};

// Ambush mode (the attic): Pilli lurks in a box. Come close and the box
// rustles; still close when it stops, and she leaps out at you. Back off in
// time and she peeks out, then sneaks off to another box. Returns true when
// it handled this step.
function ambush(p, w, dt, pig, d, canSee) {
  const boxes = p.lurkBoxes;
  if (p.state === 'lurk' || p.state === 'rustle') p.lurking = true;
  switch (p.state) {
    case 'idle':
      p.state = 'toBox';
      p.box = nextBox(p, w, pig);
      return true;
    case 'toBox': {
      const [bx, by] = boxes[p.box];
      if (walkTo(p, w, bx, by, p.speed * 1.2, dt, 2)) { p.state = 'lurk'; p.lurkT = 1.2; p.lurkIdle = 0; p.lurking = true; p.face = -p.face; }
      return true;
    }
    case 'lurk':
      p.lurkT -= dt;
      p.lurkIdle += dt;
      // bored of waiting: sneak to a box closer to the guinea pig
      if (p.lurkIdle > 7 && d > 56) { p.state = 'idle'; p.lurking = false; return true; }
      if (p.lurkT <= 0 && canSee && d < p.rustleR) {
        p.state = 'rustle'; p.rT = 0.65;
        w.say(p.x, p.y - 16, 'rapina...', '#b3adc7', 10, 0.9);
        w.sfx('rapina');
        w.emit('rustle');
      }
      return true;
    case 'rustle':
      p.rT -= dt;
      if (p.rT > 0) return true;
      p.lurking = false;
      if (canSee && d < p.leapR) {
        p.state = 'leap'; p.leapT = 0.45;
        p.tx = pig.x + (pig.moving ? pig.dir[0] * pig.speed * 0.25 : 0); p.ty = pig.y + (pig.moving ? pig.dir[1] * pig.speed * 0.25 : 0);
        p.face = pig.x > p.x ? 1 : -1;
        w.say(p.x, p.y - 26, 'MIAU!', '#f29ad0', 14, 0.9);
        w.sfx('miau');
        w.emit('leap');
      } else {
        p.state = 'peek'; p.peekT = 0.9;
        w.say(p.x, p.y - 22, '?', '#ffffff', 13, 0.6);
      }
      return true;
    case 'leap': {
      p.leapT -= dt;
      const dx = p.tx - p.x, dy = p.ty - p.y, dd = Math.hypot(dx, dy);
      if (dd > 1) { w.move(p, (dx / dd) * Math.min(dd, 130 * dt), (dy / dd) * Math.min(dd, 130 * dt), PILLI_BOX); p.moving = true; }
      else { p.tx = pig.x; p.ty = pig.y; }
      if (Math.hypot(pig.x - p.x, pig.y - p.y) < 11 && pig.stun <= 0 && w.visible(pig)) {
        p.state = 'pounce'; p.pounceT = 1.0;
        w.stats.caught++;
        w.bump(pig, Math.sign(pig.x - p.x || 1) * 34, 0, 0.9);
        w.say(p.x, p.y - 24, 'tassu tassu!', '#f29ad0', 11, 1.1);
        w.emit('pounce', { pig: pig.name });
      } else if (p.leapT <= 0) { p.state = 'rest'; p.restT = 1.0; w.say(p.x, p.y - 22, 'hups', '#f29ad0', 10, 0.7); }
      return true;
    }
    case 'peek':
      p.peekT -= dt;
      if (p.peekT <= 0) p.state = 'idle';
      return true;
  }
  p.lurking = false;
  return false;
}

// the next box: one near the guinea pig, but not right next to it (and not
// the one she was just in)
function nextBox(p, w, pig) {
  let best = p.box, bd = Infinity;
  p.lurkBoxes.forEach(([x, y], i) => {
    if (i === p.box && p.lurkBoxes.length > 1) return;
    const dd = Math.hypot(x - pig.x, y - pig.y);
    const score = (dd < 44 ? 200 - dd : dd) + w.rng() * 24;
    if (score < bd) { bd = score; best = i; }
  });
  return best;
}

export function startPlay(p, w, yarn, secs = 4) {
  p.state = 'play'; p.playT = secs;
  w.say(p.x, p.y - 24, 'Lankakerä!', '#f29ad0', 11, 1.2);
  w.sfx('miau');
  w.emit('pilliPlays', { yarn: yarn.id });
}

function swat(p, w, yarn, pig) {
  const dx = pig.x - yarn.x, dy = pig.y - yarn.y, d = Math.hypot(dx, dy) || 1;
  yarn.vx = (dx / d) * 62; yarn.vy = (dy / d) * 62; yarn.rolling = true; yarn.fromPilli = true;
  p.swatT = p.swatEvery;
  p.face = dx > 0 ? 1 : -1;
  w.say(p.x, p.y - 24, 'swish!', '#f29ad0', 11, 0.8);
  w.sfx('swish');
  w.emit('swat');
}

// yarn ball physics: rolls, bounces off walls, slows down, bumps guinea pigs
export function rollYarn(y, w, dt) {
  y.spin = (y.spin || 0) + Math.hypot(y.vx || 0, y.vy || 0) * dt;
  if (!y.rolling) return;
  const r = w.move(y, y.vx * dt, y.vy * dt, [8, 4]);
  if (r.hitX) y.vx = -y.vx * 0.7;
  if (r.hitY) y.vy = -y.vy * 0.7;
  const f = Math.pow(0.35, dt);
  y.vx *= f; y.vy *= f;
  if (Math.hypot(y.vx, y.vy) < 6) { y.rolling = false; y.vx = 0; y.vy = 0; y.fromPilli = false; }
  if (y.fromPilli) {
    for (const pig of w.pigs) {
      if (pig.stun > 0 || pig.hidden || pig.home) continue;
      if (Math.abs(pig.x - y.x) < 9 && Math.abs(pig.y - y.y) < 6) {
        w.bump(pig, y.vx * 0.7, y.vy * 0.7, 0.4);
        w.stats.hits = (w.stats.hits || 0) + 1;
        w.say(pig.x, pig.y - 22, 'pyörähdys!', '#f29ad0', 11, 1);
        w.sfx('pomps');
        y.vx *= -0.3; y.vy *= -0.3; y.fromPilli = false;
      }
    }
  }
}
