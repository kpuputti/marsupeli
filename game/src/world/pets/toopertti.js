// Toopertti, the blue tit (chapter 2). Outside the room's windows: a ♪ chirp
// shows the next window ~2 s ahead, then "KOP KOP KOP". Each knock draws the
// indoor pets to that window for ~4 s (dogs bark, Pilli jumps onto the sill,
// Simo hides, Pulla lifts her head). Toto's VINGU! makes him answer
// "ti-ti-tyy!" and fly to the window nearest Toto.
//
// Windows come from room data: {x, wy, fy} (x, the sill height on the wall
// where he sits, and the floor point under it where pets gather).
import { goShy } from './simo.js';

export const TOOP = { lead: 2, knock: 1.1, lure: 4, every: 7 };

export const toopertti = {
  init: (o) => ({
    mode: o.mode || 'window', windows: o.windows || [], wi: 0, next: 0, state: 'perch', stT: o.firstIn ?? 3,
    every: o.every ?? TOOP.every, lureSecs: o.lureSecs ?? TOOP.lure, flyFrom: null, flyT: 0, calledT: 0, knocks: 0,
  }),

  update(p, w, dt) {
    p.t += dt;
    p.calledT = Math.max(0, p.calledT - dt);
    if (p.mode === 'outdoor') { outdoor(p, w, dt); return; }
    if (p.mode === 'indoor') { indoor(p, w, dt); return; }
    if (p.mode !== 'window' || !p.windows.length) return;
    if (!p.placed) placeAtStart(p);
    p.stT -= dt;
    switch (p.state) {
      case 'perch':
        if (p.stT <= 0) {
          // pick the next window (a different one if there is a choice)
          const n = p.windows.length;
          p.next = n > 1 ? (p.wi + 1 + Math.floor(w.rng() * (n - 1))) % n : 0;
          flyTo(p, p.next);
        }
        break;
      case 'fly':
        p.flyT += dt;
        moveFly(p);
        if (p.flyT >= p.flyDur) { p.wi = p.next; place(p); p.state = 'chirp'; p.stT = TOOP.lead; w.sfx('piip'); }
        break;
      case 'chirp':
        if (p.stT <= 0) { p.state = 'knock'; p.stT = TOOP.knock; p.knocks = 0; }
        break;
      case 'knock': {
        const k = Math.floor((TOOP.knock - p.stT) / 0.33);
        while (p.knocks <= Math.min(2, k)) {
          p.knocks++;
          w.say(p.x + (p.knocks - 2) * 7, p.y - 10 - p.knocks * 2, 'KOP', '#7fe0ff', 11, 0.8);
          w.sfx('kop');
          if (p.knocks === 1) knock(p, w);
        }
        if (p.stT <= 0) { p.state = 'perch'; p.stT = p.every; }
        break;
      }
    }
  },

  // VINGU! anywhere in the room: he answers and flies to the window nearest Toto
  react(p, w, kind, pig) {
    if (kind === 'vingu' && p.mode === 'outdoor') { outdoorCall(p, w, pig); return; }
    if (kind === 'vingu' && p.mode === 'indoor') { indoorCall(p, w, pig); return; }
    if (kind !== 'vingu' || p.mode !== 'window' || !p.windows.length) return;
    if (!p.placed) placeAtStart(p);
    w.say(p.x, p.y - 12, 'ti-ti-tyy!', '#7fe0ff', 10, 1.1);
    w.sfx('titityy');
    w.emit('tooperttiCalled');
    if (p.state === 'knock' || p.calledT > 0) return;
    // he won't come again until the pets have had their look: mashing VINGU!
    // can't keep them at the glass for good
    p.calledT = Math.max(2.5, p.lureSecs + 1);
    let best = 0;
    p.windows.forEach((win, i) => { if (Math.abs(win.x - pig.x) + Math.abs(win.fy - pig.y) * 0.5 < Math.abs(p.windows[best].x - pig.x) + Math.abs(p.windows[best].fy - pig.y) * 0.5) best = i; });
    if (best === p.wi && p.state !== 'fly') { p.next = best; p.state = 'chirp'; p.stT = TOOP.lead; return; }
    flyTo(p, best);
  },
};

// ---------- outdoors (mission 13) ----------
// He eats at the bird feeder, then dives for the item he wants (p.steal: an
// item id): pecks it loose on the ground (p.peck 0..1) or snatches it from a
// guinea pig carrying it, and flies it back under the feeder. Toto's VINGU!
// makes him answer "ti-ti-tyy!" and flutter back to the feeder to sing
// (dropping what he carries).
export const OUT = { speed: 44, peck: 4, feed: [6, 8] };

function outdoor(p, w, dt) {
  const f = p.feeder;
  p.flying = p.state === 'dive' || p.state === 'home';
  p.pecking = p.state === 'feed' || p.state === 'peck';
  const it = w.items.find((i) => i.id === p.steal);
  switch (p.state) {
    case 'perch': case 'feed':
      p.state = 'feed';
      p.stT -= dt;
      if (p.stT <= 0 && it && w.status === 'play') { p.state = 'dive'; w.say(p.x, p.y - 12, 'ti-ti!', '#7fe0ff', 10, 0.8); w.sfx('piip'); w.emit('dive'); }
      break;
    case 'dive': {
      if (!it) { p.state = 'home'; break; }
      const holder = w.pigs.find((q) => q.carry === it.kind && q.carryId === it.id);
      const [tx, ty] = holder ? [holder.x, holder.y - 8] : [it.x, it.y];
      if (flyToward(p, tx, ty, dt)) {
        if (holder) {
          holder.carry = null; holder.carryId = null;
          p.carry = it.id; it.taken = true;
          w.stats.snatched = (w.stats.snatched || 0) + 1;
          w.say(p.x, p.y - 14, 'NAPS!', '#7fe0ff', 12, 1);
          w.sfx('swish');
          w.emit('snatch');
          p.state = 'home';
        } else if (!it.taken) { p.state = 'peck'; }
      }
      break;
    }
    case 'peck':
      if (!it || it.taken) { p.state = 'home'; break; }
      p.peck = Math.min(1, (p.peck || 0) + dt / (it.peckSecs || OUT.peck));
      if (Math.floor(p.t * 3) !== Math.floor((p.t - dt) * 3)) w.say(p.x + 4, p.y - 12, 'nok', '#7fe0ff', 9, 0.5);
      if (p.peck >= 1 && it.dig) {
        // a snow mound: he digs it open, and the mission says what was under it
        it.taken = true; p.peck = 0;
        w.puff(it.x, it.y - 3, '#ffffff', 8, 16);
        w.emit('birdDug', { id: it.id });
        p.state = 'home';
      } else if (p.peck >= 1) {
        p.carry = it.id; it.taken = true; p.peck = 0;
        w.stats.snatched = (w.stats.snatched || 0) + 1;
        w.say(p.x, p.y - 14, 'ti-ti-tyy!', '#7fe0ff', 10, 1);
        w.sfx('titityy');
        w.emit('snatch');
        p.state = 'home';
      }
      break;
    case 'home':
      if (p.carry && it) { it.x = p.x; it.y = p.y + 8; }
      if (flyToward(p, f.x, f.y, dt)) {
        if (p.carry && it) { it.x = f.gx; it.y = f.gy; it.taken = false; w.emit('dropped'); }
        p.carry = null;
        p.state = 'feed';
        p.stT = OUT.feed[0] + w.rng() * (OUT.feed[1] - OUT.feed[0]);
      }
      break;
  }
}

function flyToward(p, x, y, dt) {
  const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy);
  if (d < 2) { p.x = x; p.y = y; return true; }
  const st = Math.min(d, OUT.speed * dt);
  p.x += (dx / d) * st; p.y += (dy / d) * st;
  if (Math.abs(dx) > 0.5) p.face = dx > 0 ? 1 : -1;
  return d < 7;
}

function outdoorCall(p, w, pig) {
  w.say(p.x, p.y - 12, 'ti-ti-tyy!', '#7fe0ff', 10, 1.1);
  w.sfx('titityy');
  w.emit('tooperttiCalled');
  if (p.state !== 'dive' && p.state !== 'peck' && !(p.state === 'home' && p.carry)) return;
  if (Math.hypot(p.x - pig.x, p.y - pig.y) > 80) return;
  // he drops what he carries (it falls to the snow under him)
  if (p.carry) {
    const it = w.items.find((i) => i.id === p.carry);
    if (it) {
      const b = w.room.bounds;
      let x = Math.max(b.x + 6, Math.min(b.x + b.w - 6, p.x)), y = Math.max(b.y + 4, Math.min(b.y + b.h - 2, p.y + 8));
      // not inside the snowman or a bush
      for (let r = 0; r < 40 && !w.free(x, y); r += 4) {
        const a = [[r, 0], [-r, 0], [0, r], [0, -r]].find(([ax, ay]) => w.free(x + ax, y + ay));
        if (a) { x += a[0]; y += a[1]; }
      }
      it.x = x; it.y = y; it.taken = false;
      w.say(x, y - 8, 'plums!', '#c9bfff', 10, 0.8);
    }
    p.carry = null;
  }
  p.peck = 0;
  p.state = 'home';
}

// ---------- loose indoors (the finale) ----------
// He flies from perch to perch (p.perches: {x, y, gx, gy}: where he sits and
// the floor point under it) and every pet chases the point under him
// (World.chaseStep). Toto's VINGU! calls him to the perch nearest Toto.
function indoor(p, w, dt) {
  const per = p.perches;
  if (!p.placed) { p.placed = true; p.pi = p.pi || 0; p.x = per[p.pi].x; p.y = per[p.pi].y; p.state = 'perch'; p.stT = p.stT || 3; }
  p.flying = p.state === 'fly';
  p.pecking = false;
  const cur = per[p.state === 'fly' ? p.next : p.pi];
  // where the pets run to: under him (on the way, under his flight path)
  p.gx = p.state === 'fly' ? p.x : cur.gx;
  p.gy = p.state === 'fly' ? Math.min(w.room.bounds.y + w.room.bounds.h - 4, Math.max(w.room.bounds.y + 4, cur.gy + (p.y - cur.y) * 0.3)) : cur.gy;
  if (p.state === 'perch') {
    p.stT -= dt;
    if (Math.floor(p.t * 0.8) !== Math.floor((p.t - dt) * 0.8)) { w.say(p.x, p.y - 12, 'ti-ti-tyy!', '#7fe0ff', 10, 0.9); w.sfx('titityy', 0.5); }
    if (p.stT <= 0) {
      let n = Math.floor(w.rng() * (per.length - 1));
      if (n >= p.pi) n++;
      flyIndoor(p, n);
    }
  } else if (p.state === 'fly') {
    const tgt = per[p.next];
    const dx = tgt.x - p.x, dy = tgt.y - p.y, d = Math.hypot(dx, dy);
    const st = Math.min(d, (p.speed || 50) * dt);
    if (d > 0.5) { p.x += (dx / d) * st; p.y += (dy / d) * st - Math.sin(p.t * 10) * 0.3; if (Math.abs(dx) > 0.5) p.face = dx > 0 ? 1 : -1; }
    if (d < 1.5) { p.pi = p.next; p.x = tgt.x; p.y = tgt.y; p.state = 'perch'; p.stT = p.perchSecs ?? 3.5; w.emit('perch', { i: p.pi }); }
  }
}
function flyIndoor(p, n) { p.next = n; p.state = 'fly'; }
function indoorCall(p, w, pig) {
  w.say(p.x, p.y - 12, 'ti-ti-tyy!', '#7fe0ff', 10, 1.1);
  w.sfx('titityy');
  w.emit('tooperttiCalled');
  if (p.calledT > 0) return;
  p.calledT = 2;
  let best = 0;
  p.perches.forEach((q, i) => { if (Math.hypot(q.gx - pig.x, q.gy - pig.y) < Math.hypot(p.perches[best].gx - pig.x, p.perches[best].gy - pig.y)) best = i; });
  if (best === p.pi && p.state === 'perch') { p.stT = Math.max(p.stT, 3); return; }
  flyIndoor(p, best);
}

// start at the window nearest to where he was put
function placeAtStart(p) {
  p.placed = true;
  p.windows.forEach((win, i) => { if (Math.abs(win.x - p.x) < Math.abs(p.windows[p.wi].x - p.x)) p.wi = i; });
  place(p);
}
function place(p) { const win = p.windows[p.wi]; p.x = win.x; p.y = win.wy; }
function flyTo(p, i) {
  p.next = i;
  p.state = 'fly';
  p.flyFrom = [p.x, p.y];
  p.flyT = 0;
  const win = p.windows[i];
  p.flyDur = Math.max(0.4, Math.hypot(win.x - p.x, win.wy - p.y) / 80);
}
function moveFly(p) {
  const win = p.windows[p.next], k = Math.min(1, p.flyT / p.flyDur);
  p.x = p.flyFrom[0] + (win.x - p.flyFrom[0]) * k;
  p.y = p.flyFrom[1] + (win.wy - p.flyFrom[1]) * k - Math.sin(k * Math.PI) * 10;
  p.face = win.x >= p.flyFrom[0] ? 1 : -1;
}

// the knock: indoor pets rush to the window
export function knock(p, w) {
  const win = p.windows[p.wi];
  w.emit('knock', { window: p.wi, x: win.x });
  w.stats.knocks = (w.stats.knocks || 0) + 1;
  lurePets(w, win, p.lureSecs);
}

export function lurePets(w, win, secs) {
  let n = 0;
  for (const q of w.pets) {
    if (q.gone) continue;
    if (q.kind === 'simo') { goShy(q, w, 'vink!'); continue; }
    if (q.kind === 'pulla') { q.lookT = secs; continue; }
    if (!['tikva', 'taika', 'pilli'].includes(q.kind)) continue;
    if (q.kind === 'pilli' && q.state === 'sleep') continue;
    // Tikva lets go of a herd; a sniff is left for later
    if (q.kind === 'tikva' && q.state === 'herd') for (const pig of w.pigs) pig.herd = null;
    const side = (n % 3 - 1) * 12;
    n++;
    q.lure = { x: Math.max(w.room.bounds.x + 8, Math.min(w.room.bounds.x + w.room.bounds.w - 8, win.x + side)), y: win.fy, t: secs, at: false, sayT: 0 };
    q.busy = 0;
    q.state = 'lured';
  }
}
