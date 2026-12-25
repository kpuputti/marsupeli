// Kellari (cellar), for mission 15: stone walls, a tiny window at ground
// level (Toopertti knocks there), two wooden crates of sand with winter
// carrots, warm pipes along the left wall (Pulla's spot), a shelf of jars,
// the stairs up at the bottom right and Chico's basket at the bottom left.
import { spark } from '../../art/pix.js';
import { prop, aSides, aFront } from '../room.js';

const BOTTOM = 262;
export const CRATES = [{ x: 20, y: 124, w: 40, h: 16 }, { x: 66, y: 156, w: 40, h: 16 }];
// where a carrot can be pulled: just in front of (below) the crates
export const PULL_SPOTS = [[26, 146], [40, 146], [54, 146], [72, 178], [86, 178], [100, 178]];
export const PULLA_SPOT = [30, 176];
export const PULLA_ASIDE = [54, 222];

export default {
  id: 'kellari',
  name: 'Kellari',
  top: 56,
  bottom: BOTTOM,
  bounds: { x: 6, y: 108, w: 108, h: BOTTOM - 4 - 108 },
  windows: [{ x: 84, wy: 92, fy: 114 }],
  music: 'kellari',
  solids: [
    ...CRATES,
    { x: 6, y: 108, w: 6, h: 150 }, // the warm pipe along the wall
    { x: 92, y: 108, w: 22, h: 10 }, // jar shelf
    { x: 96, y: 236, w: 18, h: 10 }, // the bottom step
  ],
  hides: [
    { x: 92, y: 118, w: 22, h: 6, kind: 'shadow', name: 'hyllyn alla' },
    { x: 20, y: 140, w: 40, h: 4, kind: 'shadow', name: 'laatikon varjossa' },
  ],
  simoHides: [[103, 121]],
  zones: {
    home: { x: 8, y: 194, w: 30, h: 18 },
    nest: { x: 8, y: 194, w: 30, h: 18 },
  },
  spawn: { chico: [24, 204], toto: [18, 204], taco: [30, 204] },
  props: [
    ...CRATES.map((c, i) => prop(`crate${i}`, c.x - 1, c.y - 10, c.w + 2, c.h + 11, c.y + c.h, (P) => {
      const { x, y, w, h } = c;
      P.rect(x, y - 6, w, 6, '#e2c48a'); for (let k = 0; k < 10; k++) P.set(x + 2 + ((k * 7) % (w - 4)), y - 5 + (k % 4), '#c9a86a');
      P.rect(x, y, w, h, '#8f5d34'); P.rect(x, y, w, 2, '#a8693d'); P.rect(x, y + 8, w, 1, '#6e4426'); P.rect(x, y + h - 2, w, 2, '#6e4426');
      P.rect(x - 1, y - 6, 2, h + 6, '#7a4a2a'); P.rect(x + w - 1, y - 6, 2, h + 6, '#7a4a2a');
      // carrot tops sticking out of the sand
      for (let k = 4; k < w - 3; k += 7) { P.rect(x + k, y - 9, 1, 4, '#4f9a3c'); P.rect(x + k + 1, y - 10, 1, 4, '#6cbf4a'); P.set(x + k, y - 5, '#f08a2c'); }
    })),
    prop('shelf', 90, 74, 26, 44, 117, (P) => {
      P.rect(92, 78, 22, 2, '#7a4a2a'); P.rect(92, 92, 22, 2, '#7a4a2a'); P.rect(92, 106, 22, 2, '#7a4a2a'); P.rect(92, 78, 2, 40, '#5b3519'); P.rect(112, 78, 2, 40, '#5b3519');
      [[95, 82, '#d9584a'], [101, 83, '#e9c46a'], [107, 82, '#6cbf4a'], [95, 96, '#8a74b3'], [102, 97, '#d9584a'], [96, 110, '#e9c46a'], [104, 110, '#c49a6c']].forEach(([x, y, c]) => { P.rect(x, y, 5, 92 - 82 - 1 + (y > 100 ? -2 : 0), c); P.rect(x, y - 1, 5, 1, '#f1ece2'); });
    }),
    prop('stairs', 94, 200, 22, 46, 245, (P) => {
      for (let i = 0; i < 5; i++) { P.rect(96 + i * 0, 236 - i * 8, 18, 3, '#a8754f'); P.rect(96, 239 - i * 8, 18, 5, '#7a4a2a'); }
      P.rect(94, 200, 2, 46, '#5b3519');
    }),
    prop('basket', 7, 196, 34, 18, 199, (P) => {
      P.ellipse(23, 206, 16, 7, '#a8853f'); P.ellipse(23, 205, 14, 5, '#c9a15a'); P.ellipse(23, 205, 11, 4, '#f4d58d');
      for (let x = 10; x < 38; x += 4) P.rect(x, 207, 1, 4, '#8f6d34');
    }),
  ],
  drawBg(P) {
    // stone wall with the little window at ground level
    P.rect(0, 56, 120, 52, '#5b5770');
    for (let y = 58, r = 0; y < 106; y += 8, r++) for (let x = (r % 2) * 7; x < 120; x += 14) { P.rect(x, y, 13, 7, r % 3 ? '#6a6680' : '#635f78'); P.rect(x, y + 7, 13, 1, '#45425a'); }
    P.rect(72, 84, 24, 10, '#45425a'); P.rect(74, 86, 20, 6, '#bcd7ee'); P.rect(74, 90, 20, 2, '#f4f8fc'); P.rect(83, 86, 2, 6, '#45425a');
    P.rect(0, 104, 120, 4, '#3a3650');
    // packed earth floor
    P.rect(0, 108, 120, BOTTOM - 108, '#7d6a58');
    for (let i = 0; i < 160; i++) P.set((i * 43) % 120, 110 + ((i * 61) % (BOTTOM - 112)), i % 2 ? '#6e5c4b' : '#8a7663');
    P.tintEllipse(84, 120, 16, 4, '#bcd7ee', 0.15);
    // the warm pipe with a valve
    P.rect(6, 100, 6, BOTTOM - 104, '#b4583a'); P.rect(7, 100, 2, BOTTOM - 104, '#d9734f'); P.rect(4, 150, 10, 3, '#8f3f2a'); P.rect(4, 200, 10, 3, '#8f3f2a');
    P.ellipse(9, 176, 4, 4, '#d9584a'); P.rect(8, 172, 2, 8, '#f1ece2');
    // a branch of the warm pipe along the floor: Pulla's spot
    P.rect(6, 172, 40, 5, '#b4583a'); P.rect(6, 172, 40, 1, '#d9734f'); P.rect(44, 170, 4, 9, '#8f3f2a');
    aSides(P, '#3a3650', 56, BOTTOM);
    aFront(P, '#3a3650', BOTTOM - 4);
    spark(P, 60, 200, '#ffffff');
  },
  freeSetup(w) {
    w.addPet('pulla', PULLA_SPOT[0], PULLA_SPOT[1], { spots: [PULLA_ASIDE], solid: true, box: [22, 6] });
  },
};
