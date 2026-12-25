// The game world: all game logic runs here in fixed steps. Drawing only reads it.
import { makeRng } from '../engine/rng.js';
import { moveAndSlide, inside, dist, findPath, isFree } from '../engine/collide.js';
import { PETS } from './pets/index.js';
import { walkTo } from './pets/common.js';
import { usePower } from './powers.js';

export const DT = 1 / 60;
export const PIG_BOX = [10, 4];
export const PAPANA_MAX = 600;
export const PIG_INFO = {
  toto: { name: 'Toto', full: 'Tortilla', speed: 44, power: 'vingu', powerFi: 'VINGU!' },
  chico: { name: 'Chico', full: 'Chico', speed: 38, power: 'pomota', powerFi: 'POMOTA' },
  taco: { name: 'Taco', full: 'Taco', speed: 36, power: 'piiloudu', powerFi: 'PIILOUDU' },
};

export function makePig(name, x, y, hat = null) {
  return {
    kind: 'pig', name, x, y, hat, face: name === 'taco' ? -1 : 1, dir: [0, -1],
    moving: false, walkT: 0, speed: PIG_INFO[name].speed,
    hidden: null, hideT: 0, hideFrom: null,
    wet: 0, stomach: 0, ache: 0, carry: null, stun: 0, kx: 0, ky: 0, freeze: 0,
    herd: null, powerCd: 0, vx: 0, vy: 0, sliding: false, papanat: name === 'taco' ? Infinity : name === 'toto' ? 3 : 4,
    trail: 0, trailEvery: 0, achePapana: 0, home: false, bob: 0,
  };
}

export class World {
  constructor({ room, mission = null, pigs, seed = 1, hats = {} }) {
    this.room = room;
    this.mission = mission;
    this.rng = makeRng(seed);
    this.fxRng = makeRng(seed * 7 + 3);
    this.t = 0;
    this.status = 'play';
    this.pigs = pigs.map((p) => makePig(p.name, p.x, p.y, p.hat ?? hats[p.name] ?? null));
    this.active = 0;
    this.pets = [];
    this.items = [];
    this.papanat = [];
    this.events = [];
    this.fx = { texts: [], parts: [], rings: [], beams: [], shake: 0 };
    this.extraSolids = [];
    this.alarm = 0; // generic meter shown in the HUD by missions (HÄLY, MELU)
    this.noise = 0;
    this.stats = { caught: 0, licked: 0, ache: 0, eaten: 0, papanat: 0 };
    this.ms = {}; // mission state
    this.hint = null;
    this._id = 0;
    mission?.setup?.(this);
  }

  get pig() { return this.pigs[this.active]; }
  id() { return ++this._id; }

  // ---------- events and effects ----------
  emit(type, data = {}) { this.events.push({ type, ...data }); }
  sfx(id, vol) { this.emit('sfx', vol === undefined ? { id } : { id, vol }); }
  say(x, y, text, color = '#ffffff', size = 12, life = 1.2) {
    this.fx.texts.push({ x, y, text, color, size, t: 0, life });
  }
  puff(x, y, color = '#e9e1f7', n = 6, speed = 18) {
    for (let i = 0; i < n; i++) {
      const a = this.fxRng() * Math.PI * 2, s = speed * (0.4 + this.fxRng() * 0.6);
      this.fx.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.6 - 6, c: color, t: 0, life: 0.5 + this.fxRng() * 0.3, g: 10 });
    }
  }
  sparkle(x, y, color = '#ffe14d', n = 5) {
    for (let i = 0; i < n; i++) this.fx.parts.push({ x: x + (this.fxRng() - 0.5) * 12, y: y - this.fxRng() * 10, vx: 0, vy: -10 - this.fxRng() * 10, c: color, t: 0, life: 0.6 + this.fxRng() * 0.4, g: 0, star: true });
  }
  ring(x, y, color = '#ffe14d', max = 30) { this.fx.rings.push({ x, y, color, t: 0, life: 0.5, max }); }
  shake(s = 0.25) { this.fx.shake = Math.max(this.fx.shake, s); }

  // ---------- queries ----------
  solids() { return this.extraSolids.length ? this.room.solids.concat(this.extraSolids) : this.room.solids; }
  zone(name) { return this.room.zones[name]; }
  inZone(e, name) { const z = typeof name === 'string' ? this.room.zones[name] : name; return !!z && inside(e.x, e.y - 1, z); }
  hideAt(e) { return this.room.hides.find((h) => inside(e.x, e.y - 1, h)) || null; }
  visible(pig) { return !pig.hidden && !pig.home; }
  // wet tiles (room.slippery) slide, except on the grip rects (bath mats)
  // snow (room.snow): deep snow is slow; the trodden path and your own tracks
  // (walked twice) are fast. Tracks live on a 4 px grid in this.tracks.
  floorSpeed(e) {
    const sn = this.room.snow;
    if (!sn || sn.path?.(e.x, e.y) || (this.tracks?.get(cellKey(e.x, e.y)) || 0) >= 2) return 1;
    return sn.deep ?? 0.55;
  }
  onSnow(e) { return !!this.room.snow && this.floorSpeed(e) < 1; }
  stepTracks(pig) {
    const k = cellKey(pig.x, pig.y);
    if (k === pig.cell) return;
    pig.cell = k;
    this.tracks ||= new Map();
    // the centre cell and its neighbours across the way you walk
    const side = Math.abs(pig.dir[0]) > Math.abs(pig.dir[1]) ? [0, 4] : [4, 0];
    for (const o of [-1, 0, 1]) {
      const kk = cellKey(pig.x + side[0] * o, pig.y + side[1] * o);
      this.tracks.set(kk, Math.min(3, (this.tracks.get(kk) || 0) + 1));
    }
  }
  slippery(e) { return !!this.room.slippery && !(this.room.grip || []).some((r) => inside(e.x, e.y - 1, r)); }
  path(from, to, box = PIG_BOX, extra = null) { return findPath(from.x, from.y, to[0], to[1], box[0], box[1], extra ? this.solids().concat(extra) : this.solids(), this.room.bounds); }
  free(x, y, box = PIG_BOX) { return isFree(x, y, box[0], box[1], this.solids(), this.room.bounds); }

  // Move an entity with a feet box, sliding along walls.
  move(e, dx, dy, box = PIG_BOX) {
    const r = moveAndSlide(e.x, e.y, dx, dy, box[0], box[1], this.solids(), this.room.bounds);
    e.x = r.x; e.y = r.y;
    return r;
  }

  addPet(kind, x, y, opts = {}) {
    const p = { kind, id: this.id(), x, y, face: 1, state: 'idle', t: 0, ...PETS[kind].init?.(opts), ...opts };
    this.pets.push(p);
    return p;
  }
  petsOf(kind) { return this.pets.filter((p) => p.kind === kind); }
  addItem(kind, x, y, opts = {}) {
    const it = { kind, id: this.id(), x, y, taken: false, ...opts };
    this.items.push(it);
    return it;
  }

  dropPapana(pig, auto = false) {
    if (!auto) {
      if (pig.papanat <= 0) { this.say(pig.x, pig.y - 20, 'ei enää!', '#c9bfff', 10, 0.8); return null; }
      pig.papanat -= 1;
    }
    // behind the pig, but never outside the room; from a hiding box it lands
    // where the pig climbed in (not inside the box, where nobody can sniff it)
    const b = this.room.bounds;
    const [ox, oy] = pig.hidden === 'box' && pig.hideFrom ? pig.hideFrom : [pig.x, pig.y];
    const px = Math.min(Math.max(ox - pig.face * 7, b.x + 2), b.x + b.w - 2);
    const p = { id: this.id(), x: px, y: oy, t: 0, sniffed: false, by: pig.name };
    this.papanat.push(p);
    // a kid going for the papana crown can drop thousands: the oldest ones
    // get swept away, so a room full of papanat stays fast
    if (this.papanat.length > PAPANA_MAX) this.papanat.shift();
    this.stats.papanat++;
    this.sfx('papana');
    if (!auto || this.fxRng() < 0.5) this.say(p.x, p.y - 6, this.fxRng() < 0.5 ? 'PLOP!' : 'plop', '#e2bd8e', 11, 0.9);
    this.emit('papana', { papana: p });
    return p;
  }

  hidePig(pig, kind, spot = null) {
    pig.hidden = kind;
    pig.hideT = 0;
    if (kind === 'box' && spot) { pig.hideFrom = [pig.x, pig.y]; pig.x = spot.at[0]; pig.y = spot.at[1]; }
    this.sfx('piiloudu');
    this.puff(pig.x, pig.y - 4, '#3a3358', 8, 14);
  }
  unhide(pig) {
    if (!pig.hidden) return;
    if (pig.hidden === 'box' && pig.hideFrom) { pig.x = pig.hideFrom[0]; pig.y = pig.hideFrom[1]; }
    pig.hidden = null; pig.hideFrom = null;
  }

  // Push the pig toward a point along a path (Tikva's herding).
  herdPig(pig, to, time = 3) {
    this.unhide(pig);
    const path = this.path(pig, to) || [to];
    pig.herd = { path, i: 0, t: time };
  }
  bump(pig, dx, dy, stun = 0.4) {
    pig.kx = dx; pig.ky = dy; pig.stun = Math.max(pig.stun, stun);
  }
  makeWet(pig, secs = 3) {
    pig.wet = secs;
    this.stats.licked++;
    this.sfx('slurp');
    this.say(pig.x, pig.y - 22, 'SLURP!', '#ff8fb1', 14, 1.2);
    for (let i = 0; i < 6; i++) this.fx.parts.push({ x: pig.x + (this.fxRng() - 0.5) * 16, y: pig.y - 10 - this.fxRng() * 6, vx: (this.fxRng() - 0.5) * 20, vy: -20, c: '#7fe0ff', t: 0, life: 0.6, g: 60 });
  }
  eat(pig, amount, label = 'nam!') {
    pig.stomach = Math.min(1, pig.stomach + amount);
    this.stats.eaten++;
    this.sfx('nam');
    this.say(pig.x + 6, pig.y - 18, label, '#7fcf5f', 11, 0.9);
    if (pig.stomach >= 1 && !pig.ache) {
      pig.ache = 1;
      this.stats.ache++;
      this.sfx('maha');
      this.say(pig.x, pig.y - 26, 'murr murr', '#ff9d3c', 12, 1.6);
    }
  }

  win() {
    if (this.status !== 'play') return;
    this.status = 'won';
    const bonuses = (this.mission?.bonuses || []).map((b) => ({ ...b, got: !!b.check(this) }));
    this.result = { hearts: 1 + bonuses.filter((b) => b.got).length, bonuses, time: this.t };
    this.sfx('valmis');
    this.emit('won', { result: this.result });
  }
  lose(reason) {
    if (this.status !== 'play') return;
    this.status = 'lost';
    this.result = { reason, time: this.t };
    this.emit('lost', { reason });
  }

  // ---------- the step ----------
  update(input = {}) {
    const dt = DT;
    this.events.length = 0;
    this.updateFx(dt);
    if (this.status !== 'play') return;
    this.t += dt;
    this.extraSolids = this.pets.filter((p) => p.solid && p.state === 'sleep').map((p) => PETS[p.kind].box(p)).concat(this.ms.solids || []);
    if (input.swap && this.pigs.length > 1) this.swap();
    for (let i = 0; i < this.pigs.length; i++) this.updatePig(this.pigs[i], i === this.active ? input : {}, dt);
    for (const p of this.papanat) p.t += dt;
    for (const pet of this.pets) {
      if (pet.lookT > 0) pet.lookT -= dt;
      if (pet.hissT > 0) pet.hissT -= dt;
      if (pet.lure && this.lureStep(pet, dt)) continue;
      if (pet.chaseBird && this.chaseStep(pet, dt)) continue;
      if (pet.busy > 0) { pet.busy -= dt; pet.moving = false; pet.t += dt; continue; }
      PETS[pet.kind].update(pet, this, dt);
    }
    this.mission?.update?.(this, dt);
  }

  // A Toopertti knock: the pet runs to the window, barks or jumps at the glass,
  // then goes back to what it does. Returns true while lured.
  lureStep(pet, dt) {
    const L = pet.lure;
    L.t -= dt;
    pet.t += dt;
    pet.moving = false;
    if (L.t <= 0) {
      pet.lure = null;
      pet.hop = 0;
      if (pet.kind === 'tikva') { pet.state = 'rest'; pet.restT = 0.6; pet.alarm = 0; pet.herding = false; }
      else if (pet.kind === 'taika') { pet.state = 'return'; pet.calmT = 2; }
      else if (pet.kind === 'pilli') { pet.state = 'idle'; pet.excitedT = 0; }
      else pet.state = 'idle';
      return false;
    }
    if (!L.at) {
      L.walkT = (L.walkT || 0) + dt;
      if (walkTo(pet, this, L.x, L.y, pet.kind === 'pilli' ? 60 : 50, dt, 3) || L.walkT > 3) L.at = true;
      return true;
    }
    L.sayT -= dt;
    if (L.sayT <= 0) {
      L.sayT = 1.1;
      if (pet.kind === 'pilli') { this.say(pet.x, pet.y - 26, 'Lintu!', '#f29ad0', 11, 0.9); this.sfx('miau'); }
      else { this.say(pet.x, pet.y - 28, 'HAU!', '#ffffff', 13, 0.8); this.sfx('hau'); }
    }
    pet.hop = pet.kind === 'pilli' ? Math.abs(Math.sin(pet.t * 7)) * 6 : 0;
    return true;
  }

  // The finale: Toopertti is loose and every pet runs after him (to the floor
  // point under him), bumping guinea pigs in the way. Pets that are reacting
  // to a power (backing off, frozen, startled, shy) or sleeping run their own
  // update. Returns true when it handled this step.
  chaseStep(pet, dt) {
    const bird = this.petsOf('toopertti')[0];
    if (!bird || bird.gx == null || pet.busy > 0 || ['backoff', 'frozen', 'startled', 'shy', 'sleep', 'grumpy', 'walk', 'sniff'].includes(pet.state)) return false;
    // Tikva still can't resist a papana
    if (pet.kind === 'tikva') {
      const pap = this.papanat.find((q) => !q.sniffed && Math.hypot(q.x - pet.x, q.y - pet.y) < (pet.smell || 58));
      if (pap) { pet.state = 'sniff'; pet.target = pap.id; pet.sniffT = 0; pet.sniffWalk = 0; pet.alarm = 0; pet.hop = 0; this.say(pet.x, pet.y - 26, '?', '#ffffff', 14, 0.6); return false; }
    }
    pet.t += dt;
    pet.moving = false;
    pet.bumpT = Math.max(0, (pet.bumpT || 0) - dt);
    const side = { tikva: -12, taika: 12, pilli: 0, simo: 6 }[pet.kind] || 0;
    const tx = Math.max(this.room.bounds.x + 10, Math.min(this.room.bounds.x + this.room.bounds.w - 10, bird.gx + side));
    const sp = { pilli: 42, tikva: 34, taika: 32, simo: 30 }[pet.kind] || 30;
    const there = walkTo(pet, this, tx, bird.gy + (pet.kind === 'pilli' ? 0 : 4), sp, dt, 4);
    pet.state = 'chase';
    if (there) {
      pet.face = bird.x > pet.x ? 1 : -1;
      pet.hop = pet.kind === 'pilli' ? Math.abs(Math.sin(pet.t * 7)) * 5 : Math.abs(Math.sin(pet.t * 5)) * 2;
      pet.sayT = (pet.sayT || 0) - dt;
      if (pet.sayT <= 0) {
        pet.sayT = 1.4 + this.fxRng();
        const txt = { pilli: 'Lintu!', simo: 'vink vink!' }[pet.kind] || 'HAU!';
        this.say(pet.x, pet.y - 26, txt, pet.kind === 'pilli' ? '#f29ad0' : '#ffffff', 11, 0.8);
      }
    } else {
      pet.hop = 0;
      if (pet.bumpT <= 0) {
        for (const pig of this.pigs) {
          if (pig.home || pig.hidden || pig.stun > 0 || pig.herd) continue;
          if (Math.abs(pig.x - pet.x) < 11 && Math.abs(pig.y - pet.y) < 6) {
            const dx = pig.x - pet.x || 1, d = Math.hypot(dx, pig.y - pet.y) || 1;
            this.bump(pig, (dx / d) * 40, ((pig.y - pet.y) / d) * 26, 0.5);
            this.say(pig.x, pig.y - 20, 'kops!', '#ffffff', 11, 0.8);
            this.sfx('pomps', 0.6);
            this.stats.bumped = (this.stats.bumped || 0) + 1;
            this.emit('petBump', { pig: pig.name, pet: pet.kind });
            pet.bumpT = 1.5;
            break;
          }
        }
      }
    }
    return true;
  }

  swap() {
    const n = this.pigs.length;
    for (let k = 1; k <= n; k++) {
      const i = (this.active + k) % n;
      if (!this.pigs[i].home || k === n) { this.active = i; break; }
    }
    this.sfx('wheek');
    this.emit('swap');
  }

  updatePig(pig, input, dt) {
    pig.powerCd = Math.max(0, pig.powerCd - dt);
    pig.wet = Math.max(0, pig.wet - dt);
    pig.bob += dt;
    const ix = input.x || 0, iy = input.y || 0, mag = Math.min(1, Math.hypot(ix, iy));
    pig.moving = false;

    if (pig.ache) {
      // stomach ache: slow, rumbling, papanat pop out by themselves; calms down over time
      pig.stomach = Math.max(0, pig.stomach - dt * 0.09);
      pig.achePapana += dt;
      if (pig.achePapana > 1.6) { pig.achePapana = 0; this.dropPapana(pig, true); }
      if (pig.stomach < 0.45) { pig.ache = 0; this.say(pig.x, pig.y - 22, 'helpotti!', '#7fcf5f', 11); }
    } else {
      pig.stomach = Math.max(0, pig.stomach - dt * 0.02);
    }

    if (pig.freeze > 0) pig.freeze = Math.max(0, pig.freeze - dt);
    pig.wasSliding = pig.sliding;
    pig.sliding = false;
    if (pig.herd || pig.stun > 0 || pig.freeze > 0 || pig.hidden || pig.home) { pig.vx = 0; pig.vy = 0; }
    if (pig.herd) {
      const h = pig.herd;
      h.t -= dt;
      const tgt = h.path[h.i];
      if (!tgt || h.t <= 0) { pig.herd = null; return; }
      const dx = tgt[0] - pig.x, dy = tgt[1] - pig.y, d = Math.hypot(dx, dy);
      if (d < 2) { h.i++; return; }
      const sp = 58 * dt;
      this.move(pig, (dx / d) * Math.min(sp, d), (dy / d) * Math.min(sp, d));
      pig.face = dx > 0.2 ? 1 : dx < -0.2 ? -1 : pig.face;
      pig.moving = true; pig.walkT += dt * 1.5;
      return;
    }
    if (pig.stun > 0) {
      pig.stun = Math.max(0, pig.stun - dt);
      this.move(pig, pig.kx * dt, pig.ky * dt);
      pig.kx *= 0.9; pig.ky *= 0.9;
      return;
    }

    // frozen by Simo's sniff: can't move, but VINGU!/POMOTA still work (they make him shy)
    if (pig.freeze > 0) {
      if (input.power && pig.powerCd <= 0 && !pig.home && pig.name !== 'taco') usePower(this, pig);
      return;
    }
    if (input.power && pig.powerCd <= 0 && !pig.home) usePower(this, pig);
    if (input.papana && !pig.home) this.dropPapana(pig);

    if (pig.hidden) {
      pig.hideT += dt;
      const timed = pig.hidden === 'open' && pig.hideT > 3;
      if (mag > 0.35 || timed) { this.unhide(pig); if (timed) this.say(pig.x, pig.y - 20, 'hups!', '#c9bfff', 10); }
      else return;
    }

    const want = mag > 0.15;
    let speed = pig.speed * (pig.wet > 0 ? 0.5 : 1) * (pig.ache ? 0.55 : 1) * (pig.carry ? 0.9 : 1);
    speed *= this.mission?.speedScale?.(this, pig) ?? 1;
    if (this.room.snow) speed *= this.floorSpeed(pig);
    const s = want ? speed / Math.max(Math.hypot(ix, iy), 1) : 0;
    const tvx = ix * s, tvy = iy * s;
    const slip = this.slippery(pig);
    if (slip) {
      // momentum: you speed up and turn slowly, and keep sliding after letting go
      const k = Math.min(1, (want ? 3 : 1.1) * dt);
      pig.vx += (tvx - pig.vx) * k; pig.vy += (tvy - pig.vy) * k;
      if (!want && Math.hypot(pig.vx, pig.vy) < 2) { pig.vx = 0; pig.vy = 0; }
    } else { pig.vx = tvx; pig.vy = tvy; }
    if (!pig.vx && !pig.vy) return;
    const ox = pig.x, oy = pig.y;
    const r = this.move(pig, pig.vx * dt, pig.vy * dt);
    if (slip) {
      // bounce a little off walls; a hard hit says so
      const hard = (r.hitX && Math.abs(pig.vx) > 24) || (r.hitY && Math.abs(pig.vy) > 24);
      if (r.hitX) pig.vx *= -0.25;
      if (r.hitY) pig.vy *= -0.25;
      if (hard && pig === this.pig) { this.sfx('pomps', 0.5); this.say(pig.x, pig.y - 20, 'bonk!', '#9fd8ff', 10, 0.7); this.emit('bonk'); }
    }
    const moved = Math.hypot(pig.x - ox, pig.y - oy);
    if (want) {
      if (Math.abs(ix) > 0.15) pig.face = ix > 0 ? 1 : -1;
      pig.dir = [ix / mag, iy / mag];
    }
    if (moved <= 0.05) return;
    if (this.room.snow) this.stepTracks(pig);
    if (slip && !want) {
      // sliding with the legs still: a little spray of water
      pig.sliding = true;
      if (pig === this.pig && !pig.wasSliding && Math.hypot(pig.vx, pig.vy) > 18) this.sfx('liuku');
      if (this.fxRng() < 0.12) this.fx.parts.push({ x: pig.x - pig.face * 5, y: pig.y - 1, vx: -pig.vx * 0.3, vy: -12, c: '#9fd8ff', t: 0, life: 0.35, g: 50 });
      return;
    }
    pig.moving = true;
    const step0 = Math.floor(pig.walkT * 4);
    pig.walkT += dt * (speed / 40);
    // tiny footsteps for the pig you control (quieter when sneaking)
    if (pig === this.pig && Math.floor(pig.walkT * 4) !== step0) this.sfx(this.room.snow && this.onSnow(pig) ? 'narske' : 'askel', mag < 0.7 ? 0.4 : 1);
    if (pig.trailEvery && !(pig.sneakSafe && mag < 0.7)) {
      pig.trail += moved;
      if (pig.trail >= pig.trailEvery) { pig.trail = 0; this.dropPapana(pig, true); }
    }
  }

  updateFx(dt) {
    const f = this.fx;
    f.shake = Math.max(0, f.shake - dt);
    for (const t of f.texts) t.t += dt;
    f.texts = f.texts.filter((t) => t.t < t.life);
    for (const p of f.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 0) * dt; }
    f.parts = f.parts.filter((p) => p.t < p.life);
    for (const r of f.rings) r.t += dt;
    f.rings = f.rings.filter((r) => r.t < r.life);
    for (const b of f.beams) b.t += dt;
    f.beams = f.beams.filter((b) => b.t < b.life);
  }

  // Plain data snapshot for tests and the debug hook.
  snapshot() {
    const pig = (p) => ({ name: p.name, x: +p.x.toFixed(1), y: +p.y.toFixed(1), hidden: p.hidden, freeze: +p.freeze.toFixed(2), wet: +p.wet.toFixed(2), stomach: +p.stomach.toFixed(2), ache: p.ache, carry: p.carry, home: p.home, herded: !!p.herd, hat: p.hat, papanat: p.papanat === Infinity ? 'inf' : p.papanat });
    return {
      t: +this.t.toFixed(2), status: this.status, result: this.result || null, active: this.active,
      pigs: this.pigs.map(pig),
      pets: this.pets.map((p) => ({ kind: p.kind, x: +p.x.toFixed(1), y: +p.y.toFixed(1), state: p.state })),
      items: this.items.map((i) => ({ kind: i.kind, id: i.id, x: i.x, y: i.y, taken: i.taken })),
      papanat: this.papanat.length, alarm: +this.alarm.toFixed(2), noise: +this.noise.toFixed(2),
      stats: { ...this.stats }, ms: JSON.parse(JSON.stringify(this.ms)),
    };
  }
}

export { dist, inside };

function cellKey(x, y) { return (Math.floor(x / 4) << 8) | Math.floor(y / 4); }
