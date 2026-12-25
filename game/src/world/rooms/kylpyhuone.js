// Kylpyhuone (bathroom), for mission 11: wet tiles slide (room.slippery), the
// bath mats grip (room.grip). The bathtub at the back, the sink and the toilet,
// and the laundry basket, which is Chico's nest for the cucumber slices.
import { spark } from '../../art/pix.js';
import { prop, aSides, aFront } from '../room.js';

const BOTTOM = 252;

// the face-mask bowl on the tub edge, and the loose slices that slid off it
export const BOWL = [86, 138];
export const looseSlices = [[54, 160], [96, 168], [24, 168], [66, 200], [100, 206], [40, 234], [16, 196], [78, 226]];

export default {
  id: 'kylpyhuone',
  name: 'Kylpyhuone',
  top: 58,
  bottom: BOTTOM,
  bounds: { x: 6, y: 106, w: 108, h: BOTTOM - 4 - 106 },
  slippery: true,
  grip: [
    { x: 64, y: 136, w: 46, h: 13 }, // bath mat by the tub
    { x: 42, y: 182, w: 30, h: 14 }, // round mat in the middle
    { x: 6, y: 216, w: 34, h: 18 }, // in front of the laundry basket
    { x: 84, y: 234, w: 30, h: 14 }, // door mat
  ],
  music: 'kylpyhuone',
  solids: [
    { x: 64, y: 106, w: 52, h: 28 }, // bathtub
    { x: 6, y: 106, w: 22, h: 8 }, // sink cabinet
    { x: 32, y: 106, w: 16, h: 13 }, // toilet
    { x: 8, y: 200, w: 22, h: 14 }, // laundry basket
  ],
  hides: [
    { x: 6, y: 114, w: 22, h: 8, kind: 'shadow', name: 'lavuaarin alla' },
  ],
  simoHides: [[17, 120]],
  zones: {
    bowl: { x: 74, y: 134, w: 26, h: 10 },
    nest: { x: 6, y: 214, w: 34, h: 18 },
    home: { x: 6, y: 214, w: 34, h: 18 },
    door: { x: 84, y: 234, w: 30, h: 14 },
  },
  spawn: { chico: [98, 244], toto: [92, 244], taco: [104, 244] },
  props: [
    prop('tub', 62, 80, 56, 56, 134, (P) => {
      P.rect(64, 96, 52, 38, '#e9e1f7'); P.rect(64, 96, 52, 3, '#ffffff'); P.rect(66, 99, 48, 8, '#cfc6e6');
      P.rect(67, 100, 46, 6, '#8fd0f0'); P.rect(70, 101, 10, 1, '#d8f2ff'); P.rect(92, 103, 8, 1, '#d8f2ff');
      P.rect(64, 130, 52, 4, '#c9bfe9'); P.rect(66, 134, 4, 2, '#a8a0c4'); P.rect(110, 134, 4, 2, '#a8a0c4');
      // tap and the rubber duck
      P.rect(110, 86, 3, 12, '#b8b2c8'); P.rect(106, 86, 7, 2, '#d6d0e6');
      P.ellipse(76, 102, 3, 2, '#ffd23f'); P.rect(77, 98, 3, 3, '#ffd23f'); P.set(80, 99, '#f08a2c'); P.set(78, 99, '#1b1a1f');
      // the face-mask bowl on the edge
      P.ellipse(86, 129, 7, 2, '#f1ece2'); P.rect(80, 129, 13, 2, '#d6d0e6');
    }),
    prop('sink', 6, 78, 24, 36, 114, (P) => {
      P.rect(8, 80, 18, 12, '#bfe3e8'); P.rect(9, 81, 16, 10, '#e8f6f8'); P.rect(10, 82, 4, 1, '#ffffff');
      P.rect(6, 96, 22, 5, '#f1ece2'); P.rect(9, 97, 16, 2, '#cfc6e6'); P.rect(16, 93, 2, 4, '#b8b2c8');
      P.rect(7, 101, 20, 13, '#c9a07a'); P.rect(16, 103, 1, 10, '#a37a4f'); P.rect(13, 107, 2, 1, '#5b4330'); P.rect(19, 107, 2, 1, '#5b4330');
    }),
    prop('toilet', 31, 92, 18, 28, 119, (P) => {
      P.rect(33, 92, 14, 10, '#f1ece2'); P.rect(33, 92, 14, 2, '#ffffff');
      P.ellipse(40, 108, 8, 4, '#e9e1f7'); P.ellipse(40, 107, 6, 2, '#cfc6e6');
      P.rect(36, 110, 8, 9, '#e9e1f7'); P.tintRect(36, 117, 8, 2, '#000000', 0.15);
    }),
    prop('basket', 7, 186, 26, 28, 214, (P) => {
      P.rect(8, 192, 22, 22, '#c9a15a'); for (let y = 194; y < 214; y += 3) P.rect(8, y, 22, 1, '#a8853f'); for (let x = 10; x < 30; x += 4) P.rect(x, 192, 1, 22, '#e0c070');
      P.rect(7, 190, 24, 3, '#e0c070');
      // a sock and a towel sticking out
      P.rect(11, 186, 6, 5, '#d9584a'); P.rect(18, 187, 9, 4, '#7fc8f0'); P.rect(18, 187, 9, 1, '#bfe3ff');
    }),
  ],
  drawBg(P) {
    // tiled wall
    P.rect(0, 64, 120, 42, '#bfe3e8');
    for (let y = 66; y < 106; y += 6) P.rect(0, y, 120, 1, '#a7cfd6');
    for (let y = 66, i = 0; y < 106; y += 6, i++) for (let x = i % 2 ? 3 : 0; x < 120; x += 6) P.rect(x, y, 1, 6, '#a7cfd6');
    P.rect(0, 64, 120, 2, '#e8f6f8'); P.rect(0, 104, 120, 2, '#8fbcc4');
    // a towel hook between the toilet and the tub
    P.rect(52, 74, 8, 2, '#b8b2c8'); P.rect(52, 76, 8, 16, '#ff8fb1'); P.rect(52, 76, 8, 1, '#ffb3c9'); P.rect(52, 88, 8, 1, '#d96b8f');
    // wet floor tiles: shiny squares
    for (let y = 106, i = 0; y < BOTTOM; y += 8, i++) {
      for (let x = 0, j = 0; x < 120; x += 8, j++) {
        P.rect(x, y, 8, 8, (i + j) % 2 ? '#d8eef2' : '#c6e2e8');
        P.rect(x, y, 8, 1, '#e8f6f8');
      }
    }
    // puddles
    [[34, 150, 10, 3], [88, 190, 12, 4], [58, 218, 9, 3], [22, 182, 6, 2]].forEach(([x, y, rx, ry]) => { P.tintEllipse(x, y, rx, ry, '#7fc8f0', 0.45); P.rect(x - rx + 3, y - 1, 3, 1, '#ffffff'); });
    // bath mats (grip)
    P.rect(64, 136, 46, 13, '#6cbf4a'); P.rect(65, 137, 44, 11, '#8fd16f'); for (let x = 66; x < 108; x += 3) P.rect(x, 138, 1, 9, '#6cbf4a');
    P.ellipse(57, 189, 15, 7, '#d96bb0'); P.ellipse(57, 189, 12, 5, '#f29ad0'); P.ellipse(57, 189, 6, 2, '#d96bb0');
    P.rect(6, 216, 34, 18, '#4f78b8'); P.rect(7, 217, 32, 16, '#8fb0e6'); for (let y = 219; y < 232; y += 3) P.rect(8, y, 30, 1, '#4f78b8');
    P.rect(84, 236, 30, 12, '#7a5a30'); P.rect(86, 238, 26, 8, '#a8853f');
    aSides(P, '#8fbcc4', 64, BOTTOM);
    aFront(P, '#6f9aa2', BOTTOM - 4);
    spark(P, 26, 160, '#ffffff'); spark(P, 98, 212, '#ffffff');
  },
  freeSetup(w) {
    w.addPet('taika', 52, 146, { home: [52, 146], wakeR: 24 });
  },
};
