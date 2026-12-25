// Lastenhuone (kids' room), from the storyboard's golden carrot scene.
import { shade } from '../../art/pix.js';
import { prop, aWall, aPlanks, aSides, aFront } from '../room.js';

const BOTTOM = 272;

export default {
  id: 'lastenhuone',
  name: 'Lastenhuone',
  top: 60,
  bottom: BOTTOM,
  bounds: { x: 6, y: 104, w: 108, h: BOTTOM - 4 - 104 },
  // Toopertti's window: x, his sill height on the wall, and where pets gather below
  windows: [{ x: 94, wy: 90, fy: 110 }],
  music: 'lastenhuone',
  solids: [
    { x: 4, y: 104, w: 38, h: 27 }, // bed
    { x: 92, y: 112, w: 24, h: 18 }, // toy box
    { x: 48, y: 146, w: 24, h: 15 }, // book pile
    { x: 86, y: 220, w: 10, h: 6 }, // toy blocks
    { x: 24, y: 196, w: 8, h: 5 },
  ],
  hides: [
    { x: 6, y: 131, w: 36, h: 6, kind: 'shadow', name: 'sängyn alla' },
  ],
  zones: {
    pile: { x: 44, y: 158, w: 32, h: 12 },
    home: { x: 6, y: 240, w: 30, h: 26 },
    door: { x: 6, y: 240, w: 30, h: 26 },
  },
  spawn: { toto: [20, 254], chico: [26, 254], taco: [14, 254] },
  props: [
    prop('bed', 3, 79, 40, 53, 131, (P) => {
      P.rect(4, 80, 38, 8, '#8f5d34'); P.rect(4, 80, 38, 1, '#b07a49');
      P.rect(5, 88, 36, 34, '#f1ece2'); P.rect(8, 90, 14, 7, '#ffffff'); P.rect(8, 96, 14, 1, '#d8d1c4');
      P.rect(5, 99, 36, 23, '#d9584a');
      for (let y = 99; y < 122; y += 4) for (let x = 5; x < 41; x += 4) P.rect(x + (((y - 99) / 4) % 2) * 2, y, 2, 2, '#e9796a');
      P.rect(5, 122, 36, 6, '#7a4a2a'); P.rect(5, 128, 3, 3, '#5b3519'); P.rect(38, 128, 3, 3, '#5b3519');
    }),
    prop('toybox', 91, 104, 26, 27, 130, (P) => {
      P.ellipse(99, 109, 4, 4, '#4f78b8'); P.set(98, 107, '#8fb0e6'); P.ellipse(107, 108, 3, 3, '#a8754f');
      P.rect(92, 110, 24, 5, '#f4d58d'); P.rect(92, 115, 24, 13, '#e9b949'); P.rect(92, 120, 24, 1, '#c9952a'); P.rect(101, 118, 6, 4, '#d9584a');
    }),
    prop('pile', 47, 144, 26, 18, 161, (P) => {
      [[48, 156, 24, '#d9584a'], [50, 151, 20, '#4f78b8'], [49, 146, 22, '#e9c46a']].forEach(([x, y, w, c]) => { P.rect(x, y, w, 2, shade(c, 1.2)); P.rect(x, y + 2, w, 3, c); P.rect(x + 1, y + 3, w - 2, 1, '#f1ece2'); });
    }),
    prop('blocks', 85, 212, 12, 14, 226, (P) => {
      P.rect(86, 219, 5, 5, '#d9584a'); P.rect(91, 219, 5, 5, '#4f78b8'); P.rect(88, 214, 5, 5, '#ffd23f');
      P.rect(86, 219, 5, 1, '#ff8a7a'); P.rect(91, 219, 5, 1, '#8fb0e6'); P.rect(88, 214, 5, 1, '#fff5b0');
    }),
    prop('car', 22, 192, 12, 9, 201, (P) => {
      P.rect(24, 195, 8, 4, '#4f9a3c'); P.rect(26, 193, 4, 2, '#7fc8f0'); P.rect(24, 199, 2, 2, '#1b1630'); P.rect(30, 199, 2, 2, '#1b1630');
    }),
  ],
  drawBg(P) {
    aWall(P, '#4a6fa5', '#5279b0', '#7d9fd6', '#2f4a78');
    // rocket poster
    P.rect(46, 70, 16, 21, '#f1ece2'); P.rect(47, 71, 14, 19, '#1f2f57');
    P.rect(53, 74, 3, 9, '#e9e1f7'); P.rect(54, 73, 1, 1, '#d9584a'); P.rect(52, 81, 1, 3, '#d9584a'); P.rect(56, 81, 1, 3, '#d9584a'); P.rect(54, 84, 1, 3, '#ffb44d');
    [[49, 74], [59, 76], [50, 86], [58, 87]].forEach(([x, y]) => P.set(x, y, '#ffe14d'));
    // window with curtains
    P.rect(80, 70, 28, 22, '#e9e1f7'); P.rect(82, 72, 24, 18, '#7fc8f0'); P.rect(82, 84, 24, 6, '#a8dcf5'); P.rect(93, 72, 2, 18, '#e9e1f7');
    P.rect(85, 75, 6, 2, '#ffffff'); P.rect(97, 78, 7, 2, '#ffffff');
    P.rect(77, 68, 4, 27, '#d9584a'); P.rect(107, 68, 4, 27, '#d9584a'); P.rect(77, 68, 34, 2, '#9e3328');
    aPlanks(P, '#c99a63', '#d4a66d', '#a87a48', 103, BOTTOM);
    aSides(P, '#2f4a78', 64, BOTTOM);
    aFront(P, '#2f4a78', BOTTOM - 4);
    P.tintPoly([[82, 103], [106, 103], [112, 128], [86, 128]], '#fff6c8', 0.2);
    // round rug
    P.ellipse(60, 196, 44, 18, '#4f8a3f'); P.ellipse(60, 196, 41, 16, '#8fd16f'); P.ellipse(60, 196, 30, 11, '#4f8a3f'); P.ellipse(60, 196, 28, 10, '#8fd16f');
    // spotlight on the book pile
    P.tintPoly([[52, 103], [68, 103], [78, 162], [42, 162]], '#fff6c8', 0.16);
    P.tintRect(4, 131, 38, 2, '#000000', 0.25);
    P.tintRect(92, 128, 24, 2, '#000000', 0.25);
    P.tintRect(47, 161, 26, 2, '#000000', 0.3);
    // door mat by the door (start and finish)
    P.rect(8, 242, 26, 18, '#8f5d34'); P.rect(9, 243, 24, 16, '#b4583a');
    for (let x = 11; x < 32; x += 3) P.rect(x, 245, 1, 12, '#8f4129');
    P.rect(0, 238, 2, 26, '#1b1630');
  },
  freeSetup(w) {
    w.addPet('pilli', 100, 190, { home: [100, 190], range: 36, speed: 26 });
  },
};
