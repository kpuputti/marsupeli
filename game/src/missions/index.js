// Mission registry, in play order. Each mission module adds its logic to the
// storyboard facts in meta.js.
import { META } from './meta.js';
import m1 from './m1-heinavarkaus.js';
import m2 from './m2-kurkkuryosto.js';
import m3 from './m3-kultainenporkkana.js';
import m4 from './m4-sohvanalla.js';
import m5 from './m5-ovikello.js';
import m6 from './m6-leikkitunti.js';
import m7 from './m7-voikukkajahti.js';
import m8 from './m8-kotiin.js';
import m9 from './m9-koputus.js';
import m10 from './m10-nuuskija.js';
import m11 from './m11-liukas.js';
import m12 from './m12-aarre.js';
import m13 from './m13-lumiukko.js';
import m14 from './m14-sokkelo.js';
import m15 from './m15-porkkanat.js';
import m16 from './m16-jouluaamu.js';

const LOGIC = Object.fromEntries([m1, m2, m3, m4, m5, m6, m7, m8, m9, m10, m11, m12, m13, m14, m15, m16].map((m) => [m.id, m]));
export const MISSIONS = META.map((m) => ({
  ...m,
  kicker: m.pig === 'all' ? `TEHTÄVÄ ${m.n} · FINAALI` : m.n === 9 ? 'TEHTÄVÄ 9 · LUKU 2' : `TEHTÄVÄ ${m.n}`,
  bonuses: [],
  ...(LOGIC[m.id] || { notReady: true }),
}));
export const missionById = (id) => MISSIONS.find((m) => m.id === id);

// Free roaming in an unlocked room: no goal, the room's pets idle about.
export function freeRoam(room, { met = [], record = 0, xmas = false } = {}) {
  const garland = xmas && room.id !== 'joulutalo';
  return {
    free: true,
    kicker: 'VAPAA KULJESKELU',
    title: room.name,
    objective: 'Tutki rauhassa. Ei kiirettä!',
    bonuses: [],
    setup(w) {
      room.freeSetup?.(w);
      addVisitors(w, room, met);
    },
    // VINGU noise fades as in the missions (Taika's nose comes faster when it's loud)
    update(w, dt) { w.noise = Math.max(0, w.noise - dt * 0.05); },
    // the papana counter, and this room's record
    hud: (w) => {
      const n = w.stats.papanat, best = Math.max(record, n);
      return { clock: '', meters: [{ label: 'PAPANAT', text: `${n}`, note: best ? `ennätys ${best}${n >= best && n > record ? ' ★' : ''}` : '' }] };
    },
    // after the finale the house stays decorated: a garland of lights
    drawOver: garland ? (g, w, R) => { room.drawOver?.(g, w, R); drawGarland(g, room, R.time); } : undefined,
  };
}

const LIGHT_COLS = ['#ff5d5d', '#ffe14d', '#7fe0ff', '#ff8fb1'];
function drawGarland(g, room, time) {
  const y0 = room.top + 3, k = Math.floor(time * 2.5);
  for (let x = 2; x < 118; x++) {
    const sag = Math.round(Math.sin(((x % 30) / 30) * Math.PI) * 4);
    g.fillStyle = '#2f6b3a'; g.fillRect(x, y0 + sag, 1, 1);
    if (x % 6 === 3) {
      const i = (x - 3) / 6;
      g.fillStyle = LIGHT_COLS[(i + k) % 4];
      g.fillRect(x, y0 + sag + 1, 1, 2);
    }
  }
}

// Simo and Toopertti visit any room once you've met them (Toopertti only
// where there is a window).
export function addVisitors(w, room, met) {
  if (met.includes('simo') && !w.petsOf('simo').length) {
    const b = room.bounds;
    const spots = [[b.x + b.w - 20, b.y + b.h - 14], [b.x + 20, b.y + b.h - 14], [b.x + b.w / 2, b.y + b.h / 2], [b.x + 20, b.y + 20]];
    const at = spots.find(([x, y]) => w.free(x, y, [14, 4]) && w.pets.every((q) => Math.hypot(q.x - x, q.y - y) > 24)) || spots[2];
    w.addPet('simo', at[0], at[1], { home: at });
  }
  if (met.includes('toopertti') && room.feeder && !w.petsOf('toopertti').length) {
    w.addPet('toopertti', room.feeder.x, room.feeder.y, { mode: 'outdoor', feeder: room.feeder, state: 'feed' });
  }
  if (met.includes('toopertti') && room.windows?.length && !w.petsOf('toopertti').length) {
    const win = room.windows[0];
    w.addPet('toopertti', win.x, win.wy, { windows: room.windows, firstIn: 5, every: 9 });
  }
}
