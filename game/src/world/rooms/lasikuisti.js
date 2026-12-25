// Lasikuisti (glass veranda), from the storyboard's mission 9 scene: three
// tall windows onto the snowy yard (Toopertti can knock at any of them), the
// bird feeder outside, a plant, a wicker chair, and the tipped-over bird food bag.
import { spark } from '../../art/pix.js';
import { prop, aPlanks, aSides, aFront } from '../room.js';

const BOTTOM = 250;
const WINS = [[4, 36], [42, 36], [80, 36]];

// snowy view through a window
function snowView(P, x, y, w, h) {
  P.rect(x, y, w, h, '#bcd7ee'); P.rect(x, y + Math.round(h * 0.62), w, h - Math.round(h * 0.62), '#f4f8fc');
  for (let i = x + 2; i < x + w - 3; i += 9) { const b = y + Math.round(h * 0.66); P.poly([[i, b], [i + 3, b - 9], [i + 6, b]], '#2f5a3e'); P.rect(i + 2, b - 7, 2, 1, '#ffffff'); }
  for (let i = 0; i < 6; i++) P.set(x + ((i * 23) % w), y + ((i * 41) % Math.round(h * 0.55)), '#ffffff');
}

// spread around Pilli's spot in the middle, so each one needs her looking away
export const seedSpots = [[44, 150], [90, 176], [70, 128], [62, 214]];

export default {
  id: 'lasikuisti',
  name: 'Lasikuisti',
  top: 54,
  bottom: BOTTOM,
  bounds: { x: 6, y: 108, w: 108, h: BOTTOM - 4 - 108 },
  windows: WINS.map(([x, w]) => ({ x: x + w / 2, wy: 99, fy: 114 })),
  music: 'lasikuisti',
  solids: [
    { x: 7, y: 112, w: 14, h: 10 }, // plant
    { x: 92, y: 140, w: 24, h: 14 }, // wicker chair
    { x: 14, y: 146, w: 24, h: 18 }, // bird food bag
    { x: 98, y: 218, w: 16, h: 10 }, // boot rack
  ],
  hides: [
    { x: 90, y: 154, w: 28, h: 6, kind: 'shadow', name: 'tuolin alla' },
    { x: 96, y: 210, w: 20, h: 22, kind: 'box', at: [106, 230], name: 'saappaat' },
  ],
  simoHides: [[104, 158]],
  zones: {
    home: { x: 6, y: 224, w: 30, h: 22 },
    door: { x: 6, y: 224, w: 30, h: 22 },
  },
  spawn: { toto: [20, 236], chico: [26, 236], taco: [14, 236] },
  props: [
    prop('plant', 6, 92, 16, 32, 122, (P) => {
      P.rect(8, 112, 12, 10, '#b4583a'); P.rect(7, 110, 14, 3, '#c96b4a');
      [[9, 98, 3, 12], [13, 94, 3, 16], [17, 100, 3, 10]].forEach(([x, y, w, h], i) => P.rect(x, y, w, h, i % 2 ? '#3e7d3a' : '#6cbf4a'));
      P.tintRect(8, 122, 12, 2, '#000000', 0.25);
    }),
    prop('chair', 91, 126, 26, 30, 154, (P) => {
      P.rect(92, 140, 24, 6, '#d9b04f'); P.rect(92, 134, 24, 6, '#c9a15a'); for (let x = 93; x < 116; x += 3) P.rect(x, 134, 1, 12, '#a8853f');
      P.rect(94, 146, 2, 8, '#a8853f'); P.rect(112, 146, 2, 8, '#a8853f'); P.rect(92, 128, 24, 6, '#e0c070');
      P.rect(96, 136, 14, 4, '#d9584a'); P.rect(96, 136, 14, 1, '#ff8a7a');
      P.tintRect(92, 154, 24, 2, '#000000', 0.25);
    }),
    prop('bag', 13, 142, 28, 24, 164, (P) => {
      P.poly([[14, 150], [32, 144], [36, 160], [18, 166]], '#e2bd8e'); P.poly([[32, 144], [38, 146], [40, 158], [36, 160]], '#c49a6c');
      P.rect(22, 152, 6, 4, '#3f7fd6'); P.set(24, 153, '#f2d33a');
      [[38, 162], [41, 165], [36, 167]].forEach(([x, y]) => { P.rect(x, y, 3, 2, '#2c2a31'); P.set(x + 1, y, '#e9e1f7'); });
    }),
    prop('boots', 97, 206, 18, 24, 228, (P) => {
      P.rect(98, 222, 16, 6, '#7a4a2a'); P.rect(98, 222, 16, 1, '#a8693d');
      P.rect(100, 208, 5, 14, '#2f4f86'); P.rect(100, 218, 7, 4, '#2f4f86'); P.rect(107, 210, 5, 12, '#d9584a'); P.rect(107, 218, 7, 4, '#d9584a');
      P.rect(100, 208, 5, 1, '#4f78b8'); P.rect(107, 210, 5, 1, '#ff8a7a');
    }),
  ],
  drawBg(P) {
    // glass wall: three tall windows onto the snowy yard
    P.rect(0, 54, 120, 4, '#e3ddd0');
    P.rect(0, 58, 120, 48, '#f1ece2');
    WINS.forEach(([x, w]) => { snowView(P, x, 61, w, 38); P.rect(x + w / 2 - 1, 61, 1, 38, '#e3ddd0'); });
    // the bird feeder outside, in the middle window
    P.rect(59, 80, 2, 19, '#5b3519'); P.poly([[52, 80], [60, 74], [68, 80]], '#d9584a'); P.rect(54, 80, 12, 4, '#a8754f'); P.rect(55, 84, 10, 1, '#f4d58d');
    // ledge
    P.rect(0, 99, 120, 3, '#c78755'); P.rect(0, 102, 120, 4, '#8f5d34');
    aPlanks(P, '#d8cdb8', '#cfc3ab', '#b3a68b', 106, BOTTOM);
    P.tintPoly([[4, 106], [116, 106], [120, 150], [0, 150]], '#ffffff', 0.12);
    // rag rug and the door mat
    P.rect(40, 178, 44, 22, '#4f78b8'); for (let x = 40; x < 84; x += 4) P.rect(x, 178, 2, 22, '#8fb0e6'); P.rect(40, 186, 44, 2, '#d9584a');
    P.rect(6, 226, 30, 18, '#7a5a30'); P.rect(8, 228, 26, 14, '#a8853f'); for (let y = 230; y < 242; y += 3) P.rect(8, y, 26, 1, '#8f6d34');
    aSides(P, '#b3a68b', 58, BOTTOM);
    aFront(P, '#8f7d62', BOTTOM - 4);
    spark(P, 22, 222, '#ffffff');
  },
  freeSetup(w) {
    w.addPet('pilli', 60, 186, { home: [60, 186], range: 36, speed: 26 });
  },
};
