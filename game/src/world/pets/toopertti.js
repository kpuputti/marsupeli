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
    if (p.mode !== 'window' || !p.windows.length) return;
    if (!p.placed) {
      // start at the window nearest to where he was put
      p.placed = true;
      p.windows.forEach((win, i) => { if (Math.abs(win.x - p.x) < Math.abs(p.windows[p.wi].x - p.x)) p.wi = i; });
      place(p);
    }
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
    if (kind !== 'vingu' || p.mode !== 'window' || !p.windows.length) return;
    p.placed = true;
    w.say(p.x, p.y - 12, 'ti-ti-tyy!', '#7fe0ff', 10, 1.1);
    w.sfx('titityy');
    w.emit('tooperttiCalled');
    if (p.state === 'knock' || p.calledT > 0) return;
    p.calledT = 2.5;
    let best = 0;
    p.windows.forEach((win, i) => { if (Math.abs(win.x - pig.x) + Math.abs(win.fy - pig.y) * 0.5 < Math.abs(p.windows[best].x - pig.x) + Math.abs(p.windows[best].fy - pig.y) * 0.5) best = i; });
    if (best === p.wi && p.state !== 'fly') { p.next = best; p.state = 'chirp'; p.stT = TOOP.lead; return; }
    flyTo(p, best);
  },
};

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
