// Sauna (opened by the finale): wooden walls, the stove with stones, two
// levels of benches and a bucket with a ladle. Christmas sauna: a candle
// and a little gingerbread on the bench. Only for free roaming.
import { prop, aPlanks, aSides, aFront } from '../room.js';

const BOTTOM = 248;

export default {
  id: 'sauna',
  name: 'Sauna',
  top: 60,
  bottom: BOTTOM,
  bounds: { x: 6, y: 104, w: 108, h: BOTTOM - 4 - 104 },
  // Toopertti's window: x, his sill height on the wall, and where pets gather below
  windows: [{ x: 86, wy: 79, fy: 110 }],
  music: 'sauna',
  solids: [
    { x: 4, y: 104, w: 26, h: 18 }, // stove
    { x: 40, y: 104, w: 76, h: 24 }, // benches
    { x: 92, y: 206, w: 14, h: 8 }, // bucket
  ],
  hides: [
    { id: 'bench', x: 40, y: 128, w: 76, h: 6, kind: 'shadow', name: 'lauteiden alla' },
  ],
  zones: { home: { x: 46, y: 222, w: 28, h: 20 } },
  spawn: { toto: [54, 230], chico: [60, 230], taco: [66, 230] },
  props: [
    prop('stove', 3, 82, 28, 40, 121, (P) => {
      P.rect(4, 94, 26, 26, '#3a3358'); P.rect(4, 94, 26, 2, '#5c4a7d'); P.rect(9, 106, 16, 8, '#1b1630'); P.rect(11, 108, 12, 4, '#ff9d3c'); P.rect(13, 109, 8, 2, '#ffe14d');
      for (let i = 0; i < 9; i++) P.ellipse(8 + (i % 5) * 4 + (i > 4 ? 2 : 0), 90 - (i > 4 ? 3 : 0), 2.5, 2, i % 2 ? '#8a8499' : '#b8b2c8');
      P.rect(4, 120, 26, 2, '#1b1630');
    }),
    prop('benches', 39, 80, 78, 50, 128, (P) => {
      // upper bench against the wall
      P.rect(40, 84, 76, 4, '#e0a273'); P.rect(40, 88, 76, 12, '#c78755'); for (let x = 44; x < 116; x += 8) P.rect(x, 88, 1, 12, '#a8693d');
      // lower bench (step)
      P.rect(40, 104, 76, 4, '#e0a273'); P.rect(40, 108, 76, 18, '#c78755'); for (let x = 48; x < 116; x += 8) P.rect(x, 108, 1, 18, '#a8693d');
      P.rect(40, 126, 76, 2, '#7a4a2a');
      // candle and a gingerbread pig
      P.rect(104, 98, 3, 6, '#f1ece2'); P.set(105, 96, '#ffe14d'); P.set(105, 97, '#ff9d3c');
      P.ellipse(62, 102, 4, 2.5, '#b4744a'); P.set(60, 101, '#ffffff'); P.set(64, 101, '#ffffff'); P.rect(61, 103, 3, 1, '#ffffff');
    }),
    prop('bucket', 90, 196, 18, 18, 213, (P) => {
      P.rect(92, 202, 14, 10, '#c78755'); P.rect(92, 204, 14, 1, '#7a4a2a'); P.rect(92, 209, 14, 1, '#7a4a2a'); P.rect(93, 202, 12, 2, '#7fc8f0');
      P.line([100, 203], [106, 196], '#8f5d34'); P.rect(105, 195, 3, 2, '#8f5d34');
    }),
  ],
  drawBg(P) {
    // wooden walls
    P.rect(0, 64, 120, 40, '#c78755');
    for (let y = 66; y < 104; y += 5) P.rect(0, y, 120, 1, '#a8693d');
    P.rect(0, 64, 120, 2, '#e0a273');
    // small window with snow outside
    P.rect(76, 68, 20, 12, '#7a4a2a'); P.rect(78, 70, 16, 8, '#23305a'); [[80, 72], [86, 71], [91, 74], [83, 76]].forEach(([x, y]) => P.set(x, y, '#ffffff')); P.rect(78, 77, 16, 1, '#ffffff');
    // a thermometer
    P.rect(34, 70, 4, 14, '#f1ece2'); P.rect(35, 76, 2, 7, '#d9584a');
    aPlanks(P, '#b4744a', '#a8693d', '#7a4a2a', 103, BOTTOM);
    // duckboard
    P.rect(42, 214, 40, 28, '#e0a273'); for (let y = 216; y < 242; y += 4) P.rect(42, y, 40, 1, '#a8693d');
    aSides(P, '#5b3519', 64, BOTTOM);
    aFront(P, '#5b3519', BOTTOM - 4);
    P.tintRect(40, 128, 76, 4, '#000000', 0.3);
  },
  freeSetup(w) {
    w.addPet('pulla', 78, 120, { spots: [], zBoost: 14, noShadow: true });
  },
};
