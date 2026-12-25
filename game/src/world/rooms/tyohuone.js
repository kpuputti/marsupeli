// Työhuone (study), from the storyboard's mission 10 scene: a bookshelf, a
// window onto the snow, a desk with a screen (guinea pigs and shy Simo fit
// under it), Pulla's cushion, a rug, and a cardboard box to hide in.
import { spark } from '../../art/pix.js';
import { prop, aWall, aPlanks, aSides, aFront } from '../room.js';

const BOTTOM = 256;

function snowView(P, x, y, w, h) {
  P.rect(x, y, w, h, '#bcd7ee'); P.rect(x, y + Math.round(h * 0.62), w, h - Math.round(h * 0.62), '#f4f8fc');
  for (let i = x + 2; i < x + w - 3; i += 9) { const b = y + Math.round(h * 0.66); P.poly([[i, b], [i + 3, b - 9], [i + 6, b]], '#2f5a3e'); P.rect(i + 2, b - 7, 2, 1, '#ffffff'); }
  for (let i = 0; i < 4; i++) P.set(x + ((i * 23) % w), y + ((i * 41) % Math.round(h * 0.55)), '#ffffff');
}

// hay cubes under the desk
export const cubeSpots = [[84, 130], [94, 132], [104, 130]];

export default {
  id: 'tyohuone',
  name: 'Työhuone',
  top: 60,
  bottom: BOTTOM,
  bounds: { x: 6, y: 104, w: 108, h: BOTTOM - 4 - 104 },
  windows: [{ x: 59, wy: 90, fy: 112 }],
  music: 'tyohuone',
  solids: [
    { x: 4, y: 104, w: 30, h: 10 }, // bookshelf
    { x: 66, y: 104, w: 50, h: 9 }, // desk back (the screen side)
    { x: 66, y: 130, w: 4, h: 7 }, { x: 111, y: 130, w: 4, h: 7 }, // desk legs
    { x: 6, y: 140, w: 28, h: 8 }, // Pulla's cushion
    { x: 90, y: 196, w: 22, h: 14 }, // cardboard box
    { x: 14, y: 222, w: 16, h: 8 }, // waste basket
  ],
  hides: [
    { x: 70, y: 116, w: 40, h: 20, kind: 'shadow', name: 'pöydän alla' },
    { x: 84, y: 186, w: 34, h: 32, kind: 'box', at: [101, 208], name: 'laatikko' },
  ],
  simoHides: [[90, 124]],
  zones: {
    desk: { x: 76, y: 120, w: 36, h: 16 },
    home: { x: 40, y: 236, w: 36, h: 16 },
    door: { x: 40, y: 236, w: 36, h: 16 },
  },
  spawn: { taco: [58, 244], toto: [50, 244], chico: [66, 244] },
  props: [
    prop('shelf', 4, 62, 30, 52, 113, (P) => {
      P.rect(4, 62, 30, 50, '#7a4a2a'); P.rect(6, 64, 26, 46, '#5b3519');
      [70, 82, 94].forEach((y, r) => { let x = 7; ['#d9584a', '#4f78b8', '#e9c46a', '#6cbf4a', '#8a74b3', '#f1ece2', '#d96bb0'].forEach((c, i) => { const w = 2 + ((i + r) % 2); P.rect(x, y - 6 - ((i * r) % 2), w, 7 + ((i * r) % 2), c); x += w + (i % 3 === 2 ? 1 : 0); }); P.rect(6, y + 1, 26, 2, '#7a4a2a'); });
      P.rect(8, 100, 10, 7, '#c49a6c'); P.rect(20, 102, 8, 5, '#a8754f');
      P.tintRect(4, 112, 30, 2, '#000000', 0.25);
    }),
    // the desk is drawn in two parts: the screen and top behind, the front edge in front of a pig under it
    prop('desk', 66, 90, 50, 48, 114, (P) => {
      P.rect(70, 92, 20, 14, '#2c2a31'); P.rect(72, 94, 16, 9, '#7fc8f0'); P.rect(73, 95, 6, 1, '#ffffff'); P.rect(78, 106, 4, 3, '#2c2a31');
      P.rect(96, 100, 8, 6, '#f1ece2'); P.rect(97, 98, 6, 2, '#d9584a');
      P.rect(66, 108, 50, 4, '#c78755'); P.rect(66, 108, 50, 1, '#e0a273'); P.rect(66, 112, 50, 3, '#7a4a2a');
    }),
    prop('desklegs', 66, 115, 50, 23, 137, (P) => {
      P.rect(67, 115, 3, 22, '#5b3519'); P.rect(112, 115, 3, 22, '#5b3519');
      P.tintRect(70, 115, 42, 3, '#000000', 0.25);
    }, { seeThrough: false }),
    prop('cushion', 5, 136, 30, 13, 147, (P) => {
      P.ellipse(20, 142, 15, 5, '#2f4f86'); P.ellipse(20, 141, 14, 4, '#4f78b8'); P.ellipse(20, 140, 11, 2, '#7fa4dd');
    }),
    prop('box', 89, 184, 25, 28, 210, (P) => {
      P.poly([[89, 190], [93, 184], [113, 184], [109, 190]], '#e2bd8e');
      P.rect(89, 190, 20, 4, '#d3ab7e'); P.rect(89, 194, 20, 15, '#c49a6c'); P.rect(89, 199, 20, 1, '#a37a4f'); P.rect(109, 190, 4, 19, '#a8835a');
      P.rect(93, 191, 12, 2, '#5b4330');
    }),
    prop('basket', 13, 212, 18, 18, 229, (P) => {
      P.rect(14, 216, 16, 13, '#8a8499'); P.rect(14, 216, 16, 2, '#b8b2c8'); for (let x = 16; x < 30; x += 3) P.rect(x, 218, 1, 10, '#6f6a80');
      P.rect(17, 213, 6, 4, '#f1ece2'); P.rect(22, 214, 5, 3, '#e9e1f7');
    }),
  ],
  drawBg(P) {
    aWall(P, '#3f6b6b', '#467777', '#6fa3a3', '#2c4f4f');
    // window onto the snow
    P.rect(44, 68, 30, 22, '#e9e1f7'); snowView(P, 46, 70, 26, 18); P.rect(58, 70, 2, 18, '#e9e1f7');
    P.rect(42, 90, 34, 2, '#c9bfe9');
    aPlanks(P, '#9a7652', '#a37e58', '#7d5d3e', 103, BOTTOM);
    // the dark under the desk
    P.tintRect(70, 115, 42, 22, '#000000', 0.32);
    // rug and the door mat
    P.ellipse(52, 176, 40, 15, '#8f3f3f'); P.ellipse(52, 176, 37, 13, '#b9544e'); P.ellipse(52, 176, 26, 8, '#d9c27a'); P.ellipse(52, 176, 24, 7, '#b9544e');
    P.rect(40, 238, 36, 12, '#4f9a3c'); P.rect(41, 239, 34, 10, '#6cbf4a');
    aSides(P, '#2c4f4f', 64, BOTTOM);
    aFront(P, '#2c4f4f', BOTTOM - 4);
    spark(P, 58, 234, '#ffffff');
  },
  freeSetup(w) {
    w.addPet('pulla', 20, 142, { spots: [[20, 142]], solid: true, box: [24, 6], noShadow: true });
  },
};
