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

const LOGIC = Object.fromEntries([m1, m2, m3, m4, m5, m6, m7, m8].map((m) => [m.id, m]));
export const MISSIONS = META.map((m) => ({
  ...m,
  kicker: m.pig === 'all' ? `TEHTÄVÄ ${m.n} · FINAALI` : m.n === 9 ? 'TEHTÄVÄ 9 · LUKU 2' : `TEHTÄVÄ ${m.n}`,
  bonuses: [],
  ...(LOGIC[m.id] || { notReady: true }),
}));
export const missionById = (id) => MISSIONS.find((m) => m.id === id);

// Free roaming in an unlocked room: no goal, the room's pets idle about.
export function freeRoam(room) {
  return {
    free: true,
    kicker: 'VAPAA KULJESKELU',
    title: room.name,
    objective: 'Tutki rauhassa. Ei kiirettä!',
    bonuses: [],
    setup(w) { room.freeSetup?.(w); },
    // VINGU noise fades as in the missions (Taika's nose comes faster when it's loud)
    update(w, dt) { w.noise = Math.max(0, w.noise - dt * 0.05); },
    hud: () => ({ clock: '' }),
  };
}
