// Piha (garden), from the storyboard's mission 7 scene: the back wall of the
// house with the door and steps, a lawn, picket fences and a flower bed.
import { prop } from '../room.js';

const BOTTOM = 262;

const piha = {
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
  drawBg(P) { drawGarden(P, false); },
  freeSetup(w) {
    w.addPet('taika', 36, 200, { home: [36, 200], wakeR: 22 });
    [[30, 150], [90, 170], [40, 240]].forEach(([x, y]) => w.addItem('dandelion', x, y, { deco: true }));
  },
};
export default piha;

// The same garden in winter (free roaming once chapter 2 is open; the
// mission 7 replay stays summer): snow on the lawn, snow caps, falling snow.
const cap = (P, x, y, w) => { P.rect(x, y, w, 2, '#f4f8ff'); P.rect(x + 1, y - 1, w - 2, 1, '#ffffff'); };
export const pihaWinter = {
  ...piha,
  artKey: 'piha-talvi',
  name: 'Piha (talvi)',
  music: 'talvi',
  winter: true,
  props: [
    prop('flowerbed', 82, 116, 28, 20, 134, (P) => {
      P.ellipse(96, 128, 12, 6, '#c9d6ea'); P.ellipse(96, 127, 11, 5, '#eef3fb');
      [[88, 124], [96, 123], [104, 124]].forEach(([x, y]) => P.rect(x, y + 1, 1, 3, '#6b5a4a'));
    }),
    prop('bush', 81, 206, 30, 32, 237, (P) => {
      P.ellipse(96, 224, 14, 12, '#2f6b3a'); P.ellipse(92, 220, 9, 8, '#3f7f2f'); P.ellipse(101, 222, 8, 7, '#3f7f2f');
      P.ellipse(95, 214, 9, 4, '#f4f8ff'); P.ellipse(88, 219, 4, 2, '#ffffff'); P.ellipse(103, 218, 4, 2, '#eef3fb');
      [[88, 226], [99, 229], [104, 222]].forEach(([x, y]) => P.rect(x, y, 2, 2, '#d9584a'));
    }),
    prop('can', 10, 104, 14, 14, 117, (P) => {
      P.rect(12, 108, 8, 8, '#4f78b8'); P.rect(20, 110, 4, 1, '#4f78b8'); P.rect(23, 108, 2, 2, '#4f78b8'); cap(P, 12, 107, 8);
    }),
  ],
  drawBg(P) { drawGarden(P, true); },
  freeSetup(w) { w.addPet('taika', 36, 200, { home: [36, 200], wakeR: 22 }); },
  drawOver(g, w, R) {
    g.fillStyle = '#ffffff';
    for (let i = 0; i < 34; i++) {
      const sp = 8 + (i % 3) * 5;
      const x = (((i * 37 + Math.sin(R.time * 0.9 + i) * 5) % 120) + 120) % 120;
      const y = piha.top + ((i * 53 + R.time * sp) % (BOTTOM - piha.top));
      g.globalAlpha = i % 3 ? 0.65 : 0.95;
      g.fillRect(Math.round(x), Math.round(y), i % 4 ? 1 : 2, 1);
    }
    g.globalAlpha = 1;
  },
};

function drawGarden(P, winter) {
  // house wall with the back door, steps and windows
  P.rect(0, 58, 120, 44, '#c9b48f'); for (let y = 62; y < 102; y += 6) P.rect(0, y, 120, 1, '#b39d77');
  P.rect(0, 56, 120, 3, '#8f5d34');
  P.rect(50, 64, 22, 38, '#8f5d34'); P.rect(52, 66, 18, 36, '#4f9a7a'); P.rect(66, 82, 2, 3, '#e9c46a');
  P.rect(10, 68, 26, 18, '#e9e1f7'); P.rect(12, 70, 22, 14, '#7fc8f0'); P.rect(22, 70, 2, 14, '#e9e1f7');
  P.rect(86, 68, 26, 18, '#e9e1f7'); P.rect(88, 70, 22, 14, '#7fc8f0'); P.rect(98, 70, 2, 14, '#e9e1f7');
  // lawn
  const [l1, l2, dot] = winter ? ['#eef3fb', '#e3ebf7', '#c9d6ea'] : ['#6cbf4a', '#62b244', '#4f9a3c'];
  for (let y = 102; y < BOTTOM; y += 4) for (let x = 0; x < 120; x += 4) P.rect(x, y, 4, 4, ((x + y) / 4) % 2 ? l1 : l2);
  for (let i = 0; i < 90; i++) { const x = (i * 37) % 118, y = 110 + ((i * 53) % 148); P.set(x, y, dot); P.set(x + 1, y - 1, winter && i % 3 === 0 ? '#ffffff' : dot); }
  P.rect(46, 102, 30, 4, '#a8a2b8'); P.rect(44, 106, 34, 4, '#8a8499');
  // the nest by the door (kotipesä)
  P.rect(52, 112, 18, 8, '#a8835a'); P.rect(53, 113, 16, 6, '#e9c46a'); for (let x = 54; x < 68; x += 3) P.rect(x, 114, 2, 1, '#c99a1a');
  // Taika's sunny blanket
  P.rect(16, 186, 40, 22, '#d9584a'); for (let x = 16; x < 56; x += 8) P.rect(x, 186, 4, 22, '#f1ece2');
  P.tintRect(16, 186, 40, 22, winter ? '#dfe9f3' : '#ffe9a6', 0.15);
  // fences on the sides
  [0, 112].forEach((fx) => { for (let y = 104; y < BOTTOM; y += 10) { P.rect(fx + 2, y, 4, 9, '#f1ece2'); P.set(fx + 3, y, '#d8d1c4'); } P.rect(fx, 110, 8, 2, '#d8d1c4'); P.rect(fx, 180, 8, 2, '#d8d1c4'); P.rect(fx, 240, 8, 2, '#d8d1c4'); });
  P.rect(0, BOTTOM - 4, 120, 4, winter ? '#c9d6ea' : '#4f9a3c'); P.rect(0, BOTTOM - 4, 120, 1, winter ? '#eef3fb' : '#6cbf4a');
  if (winter) {
    // snow on the roof edge, the window sills, the steps and the fence posts
    cap(P, 0, 55, 120); cap(P, 10, 85, 26); cap(P, 86, 85, 26); cap(P, 44, 105, 34);
    [0, 112].forEach((fx) => { for (let y = 104; y < BOTTOM; y += 10) cap(P, fx + 2, y - 1, 4); });
  }
  P.tintRect(84, 236, 24, 4, '#000000', 0.25);
  P.tintRect(84, 132, 24, 3, '#000000', 0.2);
}
