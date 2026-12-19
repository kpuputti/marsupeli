// Eteinen (front hall): the front door, coats, shoes and places to hide.
import { prop, aWall, aPlanks, aSides, aFront } from '../room.js';

const BOTTOM = 262;

export default {
  id: 'eteinen',
  name: 'Eteinen',
  top: 60,
  bottom: BOTTOM,
  bounds: { x: 6, y: 104, w: 108, h: BOTTOM - 4 - 104 },
  music: 'eteinen',
  solids: [
    { x: 4, y: 104, w: 30, h: 12 }, // shoe rack
    { x: 8, y: 150, w: 4, h: 18 }, { x: 36, y: 150, w: 4, h: 18 }, // bench legs
    { x: 8, y: 208, w: 22, h: 12 }, // box
    { x: 98, y: 214, w: 16, h: 10 }, // basket
  ],
  hides: [
    { id: 'box', x: 4, y: 200, w: 32, h: 28, kind: 'box', at: [19, 222], name: 'laatikko' },
    { id: 'coats', x: 88, y: 120, w: 28, h: 18, kind: 'shadow', name: 'takkien alla' },
    { id: 'bench', x: 12, y: 150, w: 24, h: 18, kind: 'shadow', name: 'penkin alla' },
    { id: 'basket', x: 92, y: 206, w: 26, h: 24, kind: 'box', at: [106, 226], name: 'kori' },
  ],
  zones: { door: { x: 46, y: 104, w: 28, h: 14 }, home: { x: 46, y: 104, w: 28, h: 14 } },
  spawn: { taco: [60, 236], toto: [56, 236], chico: [64, 236] },
  props: [
    prop('shoes', 3, 100, 32, 18, 116, (P) => {
      P.rect(4, 102, 30, 2, '#8f5d34'); P.rect(4, 110, 30, 2, '#8f5d34'); P.rect(4, 102, 2, 14, '#7a4a2a'); P.rect(32, 102, 2, 14, '#7a4a2a');
      [[7, 99, '#d9584a'], [15, 99, '#4f78b8'], [23, 99, '#2e2b38'], [8, 107, '#e9c46a'], [18, 107, '#6cbf4a'], [26, 107, '#f1ece2']].forEach(([x, y, c]) => { P.rect(x, y, 6, 3, c); P.rect(x, y + 2, 7, 1, '#1b1630'); });
    }),
    prop('coats', 86, 78, 32, 44, 121, (P) => {
      P.rect(88, 80, 28, 2, '#5b3519'); [92, 102, 110].forEach((x) => P.rect(x, 78, 2, 4, '#c99a1a'));
      P.rect(88, 82, 12, 34, '#4f78b8'); P.rect(88, 82, 12, 2, '#8fb0e6'); P.rect(93, 84, 1, 30, '#2f4f86');
      P.rect(100, 82, 10, 38, '#d9584a'); P.rect(100, 82, 10, 2, '#ff8a7a'); P.rect(104, 90, 2, 2, '#f1ece2'); P.rect(104, 98, 2, 2, '#f1ece2');
      P.rect(108, 82, 8, 30, '#6cbf4a'); P.rect(108, 82, 8, 2, '#a8e08a');
      P.rect(96, 114, 4, 6, '#e9c46a');
    }),
    prop('bench', 6, 140, 36, 29, 168, (P) => {
      P.rect(6, 142, 36, 6, '#c78755'); P.rect(6, 142, 36, 1, '#e0a273'); P.rect(6, 148, 36, 3, '#7a4a2a');
      P.rect(8, 151, 4, 17, '#5b3519'); P.rect(36, 151, 4, 17, '#5b3519');
      P.rect(14, 138, 10, 4, '#a8458a'); P.rect(26, 139, 8, 3, '#e9c46a');
    }),
    prop('box', 7, 199, 25, 22, 220, (P) => {
      P.poly([[8, 204], [12, 199], [30, 199], [26, 204]], '#e2bd8e');
      P.rect(8, 204, 20, 4, '#d3ab7e'); P.rect(8, 208, 20, 12, '#c49a6c'); P.rect(8, 212, 20, 1, '#a37a4f'); P.rect(26, 204, 4, 16, '#a8835a');
      P.rect(12, 205, 12, 2, '#5b4330');
    }),
    prop('basket', 96, 204, 20, 21, 224, (P) => {
      P.rect(98, 210, 16, 14, '#c99a1a'); for (let y = 211; y < 224; y += 3) P.rect(98, y, 16, 1, '#a87a10');
      for (let x = 99; x < 114; x += 4) P.rect(x, 210, 1, 14, '#e9c46a');
      P.rect(97, 208, 18, 2, '#e9c46a'); P.rect(100, 204, 3, 5, '#4f78b8'); P.rect(108, 203, 3, 6, '#d9584a');
    }),
  ],
  drawBg(P) {
    aWall(P, '#b4583a', '#c06644', '#e0a273', '#7a3a26');
    // front door with a little window
    P.rect(46, 64, 28, 39, '#5b3519'); P.rect(48, 66, 24, 37, '#8f5d34'); P.rect(53, 70, 14, 10, '#7fc8f0'); P.rect(59, 70, 2, 10, '#5b3519');
    P.rect(68, 86, 2, 3, '#e9c46a'); P.rect(48, 92, 24, 1, '#7a4a2a');
    // mirror
    P.rect(84, 70, 0, 0, '#000');
    P.rect(24, 70, 14, 20, '#c99a1a'); P.rect(25, 71, 12, 18, '#b8e0f5'); P.rect(27, 73, 3, 6, '#ffffff');
    aPlanks(P, '#a8693d', '#b4744a', '#7a4a2a', 103, BOTTOM);
    // tiles by the door
    for (let y = 103; y < 125; y += 6) for (let x = 40; x < 80; x += 6) P.rect(x, y, 6, 6, ((x + y) / 6) % 2 ? '#d9d2c4' : '#bdb4a4');
    P.rect(46, 118, 28, 8, '#4f9a3c'); P.rect(47, 119, 26, 6, '#6cbf4a'); for (let x = 48; x < 72; x += 3) P.rect(x, 120, 1, 4, '#4f9a3c');
    // long rug
    P.rect(44, 140, 32, 96, '#7a3a26'); P.rect(46, 142, 28, 92, '#d9584a');
    for (let y = 146; y < 232; y += 8) P.rect(50, y, 20, 2, '#e9c46a');
    aSides(P, '#7a3a26', 64, BOTTOM);
    aFront(P, '#7a3a26', BOTTOM - 4);
    P.tintRect(4, 116, 30, 2, '#000000', 0.25);
    P.tintRect(6, 151, 36, 17, '#000000', 0.25);
    P.tintRect(88, 116, 28, 20, '#000000', 0.22);
    P.tintRect(8, 220, 23, 2, '#000000', 0.25);
    P.tintRect(97, 224, 18, 2, '#000000', 0.25);
  },
  freeSetup(w) {
    w.addPet('tikva', 60, 180, { route: [[60, 180], [30, 236], [90, 190]], sight: 0 });
  },
};
