// Autotalli (garage), for mission 14: a serpentine maze. Four walls (boxes,
// a shelf, the car, the workbench) with gaps on alternating sides, so the way
// to the hay sack at the top zigzags through four lanes. Taco comes in through
// the cat flap at the bottom left. Taller than the screen: it scrolls.
import { spark } from '../../art/pix.js';
import { prop, aSides, aFront } from '../room.js';

const BOTTOM = 344;
export const SACK = [102, 124];
// the walls, bottom to top; gaps: right, left, right, left
export const WALLS = [
  { x: 6, y: 292, w: 84, h: 8 }, // boxes
  { x: 32, y: 246, w: 82, h: 8 }, // shelf
  { x: 6, y: 196, w: 78, h: 12 }, // tyres and the car
  { x: 34, y: 150, w: 80, h: 8 }, // workbench
];
// lane middles, bottom (start) to top (sack)
export const LANES = [318, 272, 226, 180, 130];

const boxRow = (x0, x1, base) => (P) => {
  for (let x = x0, i = 0; x < x1; i++) {
    const w = [18, 14, 20, 16][i % 4], h = [14, 18, 12, 16][i % 4], ww = Math.min(w, x1 - x);
    P.rect(x, base - h, ww, h, i % 2 ? '#b08458' : '#c49a6c'); P.rect(x, base - h, ww, 2, '#d3ab7e'); P.rect(x + Math.floor(ww / 2) - 1, base - h, 2, 5, '#e2bd8e'); P.rect(x + ww - 1, base - h, 1, h, '#8f6a45');
    x += w;
  }
};

export default {
  id: 'autotalli',
  name: 'Autotalli',
  top: 56,
  bottom: BOTTOM,
  bounds: { x: 6, y: 108, w: 108, h: BOTTOM - 4 - 108 },
  outdoor: true,
  music: 'autotalli',
  solids: [
    ...WALLS,
    { x: 40, y: 112, w: 16, h: 8 }, // lawn mower
    { x: 58, y: 172, w: 16, h: 7 }, // bikes
    { x: 100, y: 312, w: 14, h: 8 }, // paint cans
  ],
  hides: [
    { x: 32, y: 254, w: 82, h: 6, kind: 'shadow', name: 'hyllyn alla' },
    { x: 6, y: 208, w: 78, h: 6, kind: 'shadow', name: 'auton alla' },
    { x: 34, y: 158, w: 80, h: 6, kind: 'shadow', name: 'penkin alla' },
  ],
  simoHides: [[60, 160]],
  zones: {
    sack: { x: 92, y: 116, w: 22, h: 14 },
    home: { x: 6, y: 318, w: 30, h: 22 },
    nest: { x: 6, y: 318, w: 30, h: 22 },
  },
  spawn: { taco: [18, 332], toto: [24, 332], chico: [30, 332] },
  props: [
    prop('row1', 6, 278, 84, 22, 299, boxRow(6, 90, 300)),
    prop('shelf', 31, 222, 84, 32, 253, (P) => {
      P.rect(32, 226, 82, 2, '#8a8499'); P.rect(32, 238, 82, 2, '#8a8499'); P.rect(32, 250, 82, 2, '#8a8499');
      for (const x of [32, 72, 112]) P.rect(x, 226, 2, 28, '#6f6a80');
      [[36, '#4f78b8'], [46, '#e9c46a'], [58, '#d9584a'], [78, '#e9e1f7'], [90, '#6cbf4a'], [102, '#c49a6c']].forEach(([x, c], i) => { P.rect(x, 230 + (i % 2), 7, 8 - (i % 2), c); P.rect(x + 2, 242, 6, 8, i % 2 ? '#8a74b3' : '#c49a6c'); });
    }),
    prop('car', 5, 168, 80, 40, 207, (P) => {
      // tyre stack on the left, the car on the right
      [[13, 204], [13, 199], [13, 194]].forEach(([x, y], i) => { P.ellipse(x, y, 7, 3, i % 2 ? '#2c2a31' : '#1b1a1f'); });
      P.ellipse(13, 194, 3, 1, '#5b5770');
      P.rect(22, 186, 62, 18, '#3f7fd6'); P.rect(22, 186, 62, 2, '#7fb0ff'); P.rect(32, 172, 40, 16, '#3f7fd6');
      P.rect(34, 174, 17, 11, '#bfe3ff'); P.rect(54, 174, 16, 11, '#bfe3ff'); P.rect(35, 175, 5, 1, '#ffffff');
      P.rect(20, 196, 66, 4, '#2f5fa6'); P.rect(82, 190, 3, 4, '#ffe14d'); P.rect(21, 190, 3, 4, '#d9584a');
      P.rect(28, 200, 12, 8, '#1b1a1f'); P.rect(66, 200, 12, 8, '#1b1a1f'); P.rect(31, 203, 5, 2, '#8a8499'); P.rect(69, 203, 5, 2, '#8a8499');
    }),
    prop('bench', 33, 128, 82, 30, 157, (P) => {
      P.rect(34, 140, 80, 5, '#a8754f'); P.rect(34, 140, 80, 1, '#c99a6c'); P.rect(36, 145, 3, 12, '#5b3519'); P.rect(109, 145, 3, 12, '#5b3519'); P.rect(72, 145, 3, 12, '#5b3519');
      P.rect(40, 134, 8, 6, '#d9584a'); P.rect(54, 136, 12, 4, '#8a8499'); P.rect(56, 133, 2, 3, '#8a8499'); P.rect(84, 132, 10, 8, '#4f9a3c'); P.rect(98, 135, 8, 5, '#e9c46a');
    }),
    prop('mower', 38, 100, 20, 20, 119, (P) => {
      P.rect(40, 110, 16, 8, '#4f9a3c'); P.rect(40, 110, 16, 2, '#6cbf4a'); P.rect(42, 116, 3, 3, '#1b1a1f'); P.rect(51, 116, 3, 3, '#1b1a1f');
      P.line([54, 110], [58, 102], '#8a8499');
    }),
    prop('bikes', 56, 158, 20, 22, 178, (P) => {
      P.ellipse(61, 174, 4, 4, '#1b1a1f'); P.ellipse(61, 174, 3, 3, '#8a8499'); P.ellipse(70, 174, 4, 4, '#1b1a1f'); P.ellipse(70, 174, 3, 3, '#8a8499');
      P.line([61, 174], [65, 166], '#d9584a'); P.line([65, 166], [70, 174], '#d9584a'); P.line([63, 164], [67, 164], '#2c2a31');
    }),
    prop('cans', 99, 304, 16, 16, 319, (P) => {
      P.rect(100, 308, 6, 10, '#e9e1f7'); P.rect(100, 310, 6, 3, '#4f78b8'); P.rect(107, 306, 7, 12, '#e9e1f7'); P.rect(107, 309, 7, 3, '#d9584a');
    }),
  ],
  drawBg(P) {
    // garage wall with tools and a high window onto the snow
    P.rect(0, 56, 120, 50, '#8a8499'); for (let y = 60; y < 106; y += 8) P.rect(0, y, 120, 1, '#7a7489');
    P.rect(76, 64, 28, 16, '#e9e1f7'); P.rect(78, 66, 24, 12, '#bcd7ee'); P.rect(78, 74, 24, 4, '#f4f8fc'); P.rect(89, 66, 2, 12, '#e9e1f7');
    P.rect(12, 66, 30, 22, '#a8754f'); [[16, 70], [22, 69], [28, 71], [34, 70]].forEach(([x, y]) => P.rect(x, y, 2, 12, '#5b5770'));
    P.rect(0, 104, 120, 4, '#6f6a80');
    // concrete floor with oil stains and painted lines
    P.rect(0, 108, 120, BOTTOM - 108, '#b8b2c8');
    for (let i = 0; i < 200; i++) P.set((i * 41) % 120, 110 + ((i * 59) % (BOTTOM - 112)), '#a8a2b8');
    P.tintEllipse(60, 232, 12, 3, '#3a3358', 0.3); P.tintEllipse(84, 284, 9, 3, '#3a3358', 0.3);
    for (let y = 262; y < 288; y += 6) P.rect(60, y, 2, 3, '#e9c46a');
    // the cat flap and Taco's blanket (start)
    P.rect(6, 318, 28, 20, '#4f78b8'); P.rect(8, 320, 24, 16, '#8fb0e6'); for (let x = 10; x < 32; x += 4) P.rect(x, 320, 1, 16, '#4f78b8');
    aSides(P, '#6f6a80', 56, BOTTOM);
    aFront(P, '#6f6a80', BOTTOM - 4);
    spark(P, 60, 160, '#ffffff');
  },
  freeSetup(w) {
    w.addPet('tikva', 20, 272, { route: [[20, 272], [100, 272]], sight: 40 });
  },
};
