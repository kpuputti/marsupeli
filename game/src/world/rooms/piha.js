// Piha (garden), from the storyboard's mission 7 scene: the back wall of the
// house with the door and steps, a lawn, picket fences and a flower bed.
import { prop } from '../room.js';

const BOTTOM = 262;

export default {
  id: 'piha',
  name: 'Piha',
  top: 54,
  bottom: BOTTOM,
  bounds: { x: 9, y: 110, w: 102, h: BOTTOM - 4 - 110 },
  music: 'piha',
  solids: [
    { x: 84, y: 122, w: 24, h: 12 }, // flower bed
    { x: 84, y: 226, w: 24, h: 12 }, // bush
    { x: 12, y: 112, w: 8, h: 6 }, // watering can
  ],
  hides: [
    { id: 'bush', x: 82, y: 236, w: 28, h: 6, kind: 'shadow', name: 'pensaan alla' },
  ],
  zones: {
    home: { x: 50, y: 110, w: 22, h: 12 },
    nest: { x: 50, y: 110, w: 22, h: 12 },
  },
  spawn: { chico: [60, 132], toto: [54, 132], taco: [66, 132] },
  props: [
    prop('flowerbed', 82, 116, 28, 20, 134, (P) => {
      P.ellipse(96, 128, 12, 6, '#7a4e33'); P.ellipse(96, 127, 11, 5, '#8b5a3c');
      [[88, 124, '#d9584a'], [92, 120, '#ffffff'], [96, 123, '#d96bb0'], [100, 119, '#ffd23f'], [104, 124, '#d9584a'], [94, 127, '#7fc8f0']].forEach(([x, y, c]) => { P.rect(x, y + 2, 1, 4, '#3f7f2f'); P.rect(x - 1, y, 3, 2, c); P.set(x, y, '#fff5b0'); });
    }),
    prop('bush', 81, 206, 30, 32, 237, (P) => {
      P.ellipse(96, 224, 14, 12, '#3f7f2f'); P.ellipse(92, 220, 9, 8, '#4f9a3c'); P.ellipse(101, 222, 8, 7, '#4f9a3c'); P.ellipse(95, 215, 6, 5, '#62b244');
      [[88, 224], [99, 228], [104, 218], [93, 212]].forEach(([x, y]) => P.rect(x, y, 2, 2, '#d9584a'));
    }),
    prop('can', 10, 104, 14, 14, 117, (P) => {
      P.rect(12, 108, 8, 8, '#4f78b8'); P.rect(12, 108, 8, 1, '#8fb0e6'); P.rect(20, 110, 4, 1, '#4f78b8'); P.rect(23, 108, 2, 2, '#4f78b8'); P.rect(14, 105, 4, 1, '#2f4f86'); P.set(13, 106, '#2f4f86'); P.set(18, 106, '#2f4f86');
    }),
  ],
  drawBg(P) {
    // house wall with the back door, steps and windows
    P.rect(0, 58, 120, 44, '#c9b48f'); for (let y = 62; y < 102; y += 6) P.rect(0, y, 120, 1, '#b39d77');
    P.rect(0, 56, 120, 3, '#8f5d34');
    P.rect(50, 64, 22, 38, '#8f5d34'); P.rect(52, 66, 18, 36, '#4f9a7a'); P.rect(66, 82, 2, 3, '#e9c46a');
    P.rect(10, 68, 26, 18, '#e9e1f7'); P.rect(12, 70, 22, 14, '#7fc8f0'); P.rect(22, 70, 2, 14, '#e9e1f7');
    P.rect(86, 68, 26, 18, '#e9e1f7'); P.rect(88, 70, 22, 14, '#7fc8f0'); P.rect(98, 70, 2, 14, '#e9e1f7');
    // lawn
    for (let y = 102; y < BOTTOM; y += 4) for (let x = 0; x < 120; x += 4) P.rect(x, y, 4, 4, ((x + y) / 4) % 2 ? '#6cbf4a' : '#62b244');
    for (let i = 0; i < 90; i++) { const x = (i * 37) % 118, y = 110 + ((i * 53) % 148); P.set(x, y, '#4f9a3c'); P.set(x + 1, y - 1, '#4f9a3c'); }
    P.rect(46, 102, 30, 4, '#a8a2b8'); P.rect(44, 106, 34, 4, '#8a8499');
    // the nest by the door (kotipesä)
    P.rect(52, 112, 18, 8, '#a8835a'); P.rect(53, 113, 16, 6, '#e9c46a'); for (let x = 54; x < 68; x += 3) P.rect(x, 114, 2, 1, '#c99a1a');
    // Taika's sunny blanket
    P.rect(16, 186, 40, 22, '#d9584a'); for (let x = 16; x < 56; x += 8) P.rect(x, 186, 4, 22, '#f1ece2');
    P.tintRect(16, 186, 40, 22, '#ffe9a6', 0.15);
    // fences on the sides
    [0, 112].forEach((fx) => { for (let y = 104; y < BOTTOM; y += 10) { P.rect(fx + 2, y, 4, 9, '#f1ece2'); P.set(fx + 3, y, '#d8d1c4'); } P.rect(fx, 110, 8, 2, '#d8d1c4'); P.rect(fx, 180, 8, 2, '#d8d1c4'); P.rect(fx, 240, 8, 2, '#d8d1c4'); });
    P.rect(0, BOTTOM - 4, 120, 4, '#4f9a3c'); P.rect(0, BOTTOM - 4, 120, 1, '#6cbf4a');
    P.tintRect(84, 236, 24, 4, '#000000', 0.25);
    P.tintRect(84, 132, 24, 3, '#000000', 0.2);
  },
  freeSetup(w) {
    w.addPet('taika', 36, 200, { home: [36, 200], wakeR: 22 });
    [[30, 150], [90, 170], [40, 240]].forEach(([x, y]) => w.addItem('dandelion', x, y, { deco: true }));
  },
};
