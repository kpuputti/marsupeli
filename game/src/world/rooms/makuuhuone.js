// Makuuhuone (bedroom), from the storyboard's house scene: dotted teal
// wallpaper, a window with the moon, and the big bed where Pulla sleeps.
import { prop, aWall, aPlanks, aSides, aFront } from '../room.js';

const BOTTOM = 272;

export default {
  id: 'makuuhuone',
  name: 'Makuuhuone',
  top: 60,
  bottom: BOTTOM,
  bounds: { x: 6, y: 104, w: 108, h: BOTTOM - 4 - 104 },
  // Toopertti's window: x, his sill height on the wall, and where pets gather below
  windows: [{ x: 83, wy: 85, fy: 110 }],
  music: 'makuuhuone',
  solids: [
    { x: 4, y: 104, w: 30, h: 14 }, // wardrobe
    { x: 60, y: 104, w: 56, h: 46 }, // bed
    { x: 38, y: 104, w: 16, h: 10 }, // nightstand
  ],
  hides: [
    { id: 'bed', x: 62, y: 146, w: 52, h: 8, kind: 'shadow', name: 'sängyn alla' },
  ],
  zones: { home: { x: 6, y: 244, w: 30, h: 22 }, door: { x: 6, y: 244, w: 30, h: 22 } },
  spawn: { toto: [56, 252], chico: [62, 252], taco: [50, 252] },
  // where Pilli curls up next to Pulla
  napSpot: [74, 136],
  props: [
    prop('wardrobe', 3, 66, 32, 52, 117, (P) => {
      P.rect(4, 68, 30, 50, '#8f5d34'); P.rect(4, 68, 30, 2, '#b07a49');
      P.rect(6, 71, 12, 44, '#a8693d'); P.rect(20, 71, 12, 44, '#a8693d');
      P.rect(16, 90, 1, 4, '#e9c46a'); P.rect(21, 90, 1, 4, '#e9c46a');
      P.rect(4, 115, 30, 3, '#5b3519');
    }),
    prop('nightstand', 37, 94, 18, 21, 114, (P) => {
      P.rect(38, 104, 16, 10, '#a8693d'); P.rect(38, 104, 16, 1, '#c78755'); P.rect(44, 108, 4, 1, '#e9c46a');
      // lamp
      P.rect(45, 100, 2, 4, '#3a2a22'); P.poly([[42, 100], [50, 100], [48, 95], [44, 95]], '#f2c14e');
    }),
    prop('bed', 59, 84, 58, 70, 150, (P) => {
      P.rect(60, 84, 56, 10, '#8b5a3c'); P.rect(60, 84, 56, 1, '#b07a49');
      P.rect(61, 94, 54, 50, '#f6f0e0');
      P.rect(63, 96, 16, 9, '#ffffff'); P.rect(63, 104, 16, 1, '#d8d1c4');
      P.rect(61, 108, 54, 36, '#f2c14e'); P.rect(61, 108, 54, 2, '#ffd76e');
      for (let y = 114; y < 142; y += 6) for (let x = 64 + ((y - 114) / 6 % 2) * 3; x < 113; x += 6) P.rect(x, y, 2, 2, '#e0a92f');
      P.rect(60, 144, 56, 6, '#6d4430'); P.rect(60, 144, 56, 1, '#8b5a3c');
      P.rect(61, 150, 4, 3, '#4a2e1c'); P.rect(111, 150, 4, 3, '#4a2e1c');
    }),
  ],
  drawBg(P) {
    aWall(P, '#9cc7c6', null, '#c3e0dd', '#6f9c9b');
    for (let y = 70; y < 98; y += 7) for (let x = 3 + ((y - 70) / 7 % 2) * 4; x < 120; x += 8) P.rect(x, y, 2, 2, '#c3e0dd');
    // window with the moon
    P.rect(70, 66, 26, 20, '#f4ead4'); P.rect(72, 68, 22, 16, '#23305a'); P.ellipse(87, 73, 3, 3, '#ffe9a6'); P.rect(82, 68, 1, 16, '#f4ead4');
    [[75, 71], [78, 78], [91, 80]].forEach(([x, y]) => P.set(x, y, '#ffffff'));
    aPlanks(P, '#a8754f', '#b07d57', '#7a4e33', 103, BOTTOM);
    // round rug
    P.ellipse(56, 198, 34, 22, '#8a74b3'); P.ellipse(56, 198, 30, 19, '#b9a3e3'); P.ellipse(56, 198, 20, 12, '#8a74b3'); P.ellipse(56, 198, 16, 9, '#c9b8ef');
    // Pilli's basket
    P.ellipse(96, 232, 12, 6, '#a87a10'); P.ellipse(96, 231, 10, 4, '#e9c46a'); P.ellipse(96, 231, 8, 3, '#d9584a');
    // door mat
    P.rect(8, 252, 26, 12, '#4f9a3c'); P.rect(9, 253, 24, 10, '#6cbf4a');
    aSides(P, '#5b3519', 64, BOTTOM);
    aFront(P, '#5b3519', BOTTOM - 4);
    P.tintRect(4, 118, 30, 2, '#000000', 0.25);
    P.tintRect(60, 150, 56, 4, '#000000', 0.3);
  },
  freeSetup(w) {
    w.addPet('pulla', 92, 124, { spots: [], zBoost: 30, noShadow: true });
    const y = w.addItem('yarnBlue', 40, 200, { rolling: false, vx: 0, vy: 0 });
    w.addPet('pilli', 96, 230, { home: [96, 230], range: 30, speed: 24, yarn: y.id, lovesYarn: true });
  },
};
