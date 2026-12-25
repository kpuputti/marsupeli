// Joulutalo (the house on Christmas morning), for the finale: the living room
// decorated, with the tree and its lights at the top right, the open window
// Toopertti came in through, the sofa, a bookshelf wall with two gaps (Pulla
// naps in the wide one), and the hall at the bottom where the guinea pigs
// wake up. Taller than the screen: it scrolls.
import { spark } from '../../art/pix.js';
import { prop, aPlanks, aSides, aFront } from '../room.js';

const BOTTOM = 316;
const LIGHTS = [[94, 84], [102, 90], [90, 100], [106, 104], [96, 108], [86, 114], [110, 114], [100, 112], [98, 76], [92, 94]];
export const TREE = { x: 78, y: 124, w: 36, h: 16 };
export const GAP = [80, 232]; // the wide gap in the shelf wall, Pulla's spot
// Toopertti's perches: where he sits (x, y) and the floor under it (gx, gy)
export const PERCHES = [
  { x: 22, y: 96, gx: 22, gy: 128 }, // the window frame
  { x: 98, y: 84, gx: 66, gy: 146 }, // the tree top (pets wait in front)
  { x: 46, y: 160, gx: 46, gy: 186 }, // the sofa back
  { x: 100, y: 214, gx: 100, gy: 252 }, // the bookshelf
  { x: 30, y: 250, gx: 30, gy: 268 }, // the coat rack in the hall
  { x: 66, y: 112, gx: 66, gy: 140 }, // the ceiling lamp
];

export default {
  id: 'joulutalo',
  name: 'Joulutalo',
  top: 56,
  bottom: BOTTOM,
  bounds: { x: 6, y: 108, w: 108, h: BOTTOM - 4 - 108 },
  windows: [{ x: 22, wy: 96, fy: 120 }],
  perches: PERCHES,
  music: 'joulutalo',
  solids: [
    { x: 84, y: 112, w: 30, h: 12 }, // the tree
    { x: 8, y: 166, w: 46, h: 12 }, // sofa
    { x: 22, y: 226, w: 48, h: 8 }, // shelf wall, left part
    { x: 92, y: 226, w: 22, h: 8 }, // shelf wall, right part
    { x: 94, y: 270, w: 20, h: 8 }, // shoe rack
  ],
  hides: [
    { x: 8, y: 178, w: 46, h: 6, kind: 'shadow', name: 'sohvan alla' },
    { x: 84, y: 124, w: 30, h: 4, kind: 'shadow', name: 'kuusen alla' },
  ],
  simoHides: [[30, 182]],
  zones: {
    tree: TREE,
    home: TREE,
    start: { x: 6, y: 284, w: 44, h: 24 },
  },
  spawn: { toto: [18, 296], chico: [30, 300], taco: [42, 296] },
  props: [
    prop('tree', 76, 60, 42, 64, 123, (P) => {
      P.rect(96, 114, 4, 9, '#5b3519'); P.rect(90, 118, 16, 5, '#d9584a'); P.rect(90, 118, 16, 1, '#ff8a7a');
      [[98, 64, 8, 82], [98, 76, 13, 96], [98, 88, 17, 108], [98, 98, 20, 118]].forEach(([cx, top, hw, bot]) => P.poly([[cx - hw, bot], [cx, top], [cx + hw, bot]], '#2f6b3a'));
      [[98, 82, 8], [98, 96, 12], [98, 108, 15]].forEach(([cx, y, hw]) => P.rect(cx - hw, y - 2, hw * 2, 1, '#3e7d3a'));
      P.poly(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 2 : 5; return [98 + Math.cos(a) * r, 62 + Math.sin(a) * r]; }), '#ffe14d');
    }),
    prop('sofa', 6, 146, 50, 32, 177, (P) => {
      P.rect(8, 150, 46, 10, '#8a74b3'); P.rect(8, 150, 46, 2, '#a892d0'); P.rect(8, 160, 46, 10, '#7a64a3'); P.rect(8, 160, 46, 1, '#9a84c3');
      P.rect(6, 154, 5, 18, '#6a5493'); P.rect(51, 154, 5, 18, '#6a5493'); P.rect(10, 170, 3, 6, '#3e3158'); P.rect(49, 170, 3, 6, '#3e3158');
      P.rect(16, 154, 8, 6, '#d9584a'); P.rect(38, 154, 8, 6, '#4f9a3c');
    }),
    prop('shelfL', 21, 200, 50, 34, 233, (P) => {
      P.rect(22, 202, 48, 32, '#7a4a2a'); P.rect(24, 204, 44, 28, '#5b3519'); P.rect(24, 216, 44, 2, '#7a4a2a');
      let x = 25; ['#d9584a', '#4f78b8', '#e9c46a', '#6cbf4a', '#8a74b3', '#f1ece2', '#d96bb0', '#4f78b8', '#e9c46a'].forEach((c, i) => { P.rect(x, 207 - (i % 2), 3, 9 + (i % 2), c); x += 4; });
      P.rect(48, 222, 8, 8, '#2f6b3a'); P.rect(58, 224, 8, 6, '#c49a6c');
    }),
    prop('shelfR', 91, 200, 24, 34, 233, (P) => {
      P.rect(92, 202, 22, 32, '#7a4a2a'); P.rect(94, 204, 18, 28, '#5b3519'); P.rect(94, 216, 18, 2, '#7a4a2a');
      P.rect(96, 208, 4, 8, '#e9c46a'); P.rect(102, 209, 4, 7, '#d9584a'); P.rect(97, 222, 12, 8, '#c49a6c');
    }),
    prop('rack', 20, 236, 22, 40, 275, (P) => {
      P.rect(29, 240, 3, 34, '#5b3519'); P.rect(22, 240, 18, 2, '#7a4a2a'); P.rect(22, 242, 6, 14, '#d9584a'); P.rect(33, 242, 6, 12, '#4f78b8');
      P.rect(24, 272, 14, 3, '#5b3519');
    }),
    prop('shoes', 93, 262, 22, 16, 277, (P) => {
      P.rect(94, 272, 20, 4, '#7a4a2a'); P.rect(96, 266, 6, 6, '#2c2a31'); P.rect(104, 267, 7, 5, '#d9584a');
    }),
  ],
  drawBg(P) {
    aWall(P);
    aPlanks(P, '#b07a49', '#b9824f', '#8f5d34', 104, BOTTOM);
    // rug, hall runner and the doormat
    P.ellipse(60, 196, 42, 16, '#2f4f86'); P.ellipse(60, 196, 39, 14, '#4f78b8'); P.ellipse(60, 196, 28, 9, '#d9c27a'); P.ellipse(60, 196, 26, 8, '#4f78b8');
    P.rect(8, 286, 40, 22, '#8f3f3f'); P.rect(10, 288, 36, 18, '#b9544e'); for (let x = 12; x < 46; x += 4) P.rect(x, 288, 1, 18, '#d9c27a');
    aSides(P, '#3e3158', 64, BOTTOM);
    aFront(P, '#3e3158', BOTTOM - 4);
    spark(P, 60, 196, '#ffffff');
  },
  // the tree lights twinkle
  drawOver(g, w, R) {
    const k = Math.floor(R.time * 3);
    const cols = ['#ff5d5d', '#ffe14d', '#7fe0ff', '#ff8fb1'];
    LIGHTS.forEach(([x, y], i) => { g.fillStyle = cols[(i + k) % 4]; g.fillRect(x, y, 1, 1); if ((i + k) % 3 === 0) { g.globalAlpha = 0.4; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); g.globalAlpha = 1; } });
  },
  freeSetup(w) {
    w.addPet('pulla', GAP[0], GAP[1], { spots: [[60, 260]], solid: true, box: [20, 6] });
  },
};

// the wall: purple with a garland of lights and the open, snowy window
function aWall(P) {
  P.rect(0, 64, 120, 3, '#8a74b3'); P.rect(0, 67, 120, 34, '#5c4a7d');
  for (let x = 3; x < 120; x += 8) P.rect(x, 67, 3, 34, '#665392');
  P.rect(0, 99, 120, 5, '#3e3158');
  for (let x = 0; x < 120; x++) { const y = 68 + Math.round(Math.abs(Math.sin(x / 9.5)) * 4); P.set(x, y, '#2f6b3a'); P.set(x, y + 1, '#3e7d3a'); if (x % 6 === 0) P.set(x, y + 2, ['#ff5d5d', '#ffe14d', '#7fe0ff', '#8fd16f'][(x / 6) % 4]); }
  P.rect(8, 74, 28, 22, '#e9e1f7'); P.rect(10, 76, 24, 18, '#1f2f57'); P.rect(10, 88, 24, 6, '#dfe9f3');
  [[13, 79], [24, 78], [30, 83], [17, 84]].forEach(([x, y]) => P.set(x, y, '#ffffff'));
  P.poly([[22, 76], [30, 72], [30, 98], [22, 94]], '#cfc8e6'); P.poly([[23, 77], [29, 74], [29, 95], [23, 93]], '#9fb8e0');
  // the ceiling lamp hangs above the rug
  P.rect(65, 56, 2, 52, '#3e3158'); P.poly([[58, 108], [66, 102], [74, 108]], '#e9c46a'); P.rect(60, 108, 12, 1, '#fff5b0');
}
