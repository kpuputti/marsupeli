// Keittiö (kitchen), from the storyboard's Chico kitchen scene.
import { spark } from '../../art/pix.js';
import { prop, aSides, aFront } from '../room.js';

const BOTTOM = 262;

export default {
  id: 'keittio',
  name: 'Keittiö',
  top: 54,
  bottom: BOTTOM,
  bounds: { x: 6, y: 112, w: 108, h: BOTTOM - 4 - 112 },
  music: 'keittio',
  solids: [
    { x: 6, y: 112, w: 26, h: 22 }, // vegetable crate
    { x: 35, y: 112, w: 12, h: 40 }, // recycling bins next to the crate
    { x: 42, y: 165, w: 3, h: 6 }, { x: 76, y: 165, w: 3, h: 6 }, // table legs
    { x: 85, y: 162, w: 3, h: 6 }, { x: 97, y: 162, w: 3, h: 6 }, // chair legs
  ],
  hides: [
    { x: 42, y: 152, w: 36, h: 14, kind: 'shadow', name: 'pöydän alla' },
  ],
  zones: {
    crate: { x: 3, y: 130, w: 31, h: 14 },
    nest: { x: 84, y: 220, w: 30, h: 20 },
    home: { x: 84, y: 220, w: 30, h: 20 },
  },
  spawn: { chico: [99, 233], toto: [92, 233], taco: [104, 233] },
  props: [
    // vegetable crate (the goal)
    prop('crate', 5, 116, 28, 19, 134, (P) => {
      P.rect(6, 118, 26, 3, '#c49a6c'); P.rect(6, 121, 26, 12, '#a8754f');
      for (let y = 124; y < 133; y += 4) P.rect(6, y, 26, 1, '#7a4e33');
      P.rect(6, 118, 26, 1, '#e0b88a');
    }),
    // recycling bins
    prop('bins', 34, 100, 14, 53, 152, (P) => {
      P.rect(35, 104, 12, 22, '#4f78b8'); P.rect(35, 104, 12, 2, '#8fb0e6'); P.rect(38, 101, 6, 3, '#2f4f86'); P.rect(39, 112, 4, 4, '#f1ece2');
      P.rect(35, 128, 12, 24, '#4f9a3c'); P.rect(35, 128, 12, 2, '#7fcf5f'); P.rect(38, 125, 6, 3, '#2f6b3a'); P.rect(39, 137, 4, 4, '#f1ece2');
      P.rect(46, 104, 1, 48, '#0b0a14');
    }),
    // table with a plate and a cup
    prop('table', 39, 142, 42, 31, 171, (P) => {
      [[42, 158], [76, 158]].forEach(([x, y]) => P.rect(x, y, 3, 14, '#5b3519'));
      P.rect(40, 144, 40, 10, '#c78755'); P.rect(40, 144, 40, 1, '#e0a273'); P.rect(40, 154, 40, 4, '#7a4a2a');
      P.ellipse(52, 148, 5, 2.5, '#f1ece2'); P.rect(65, 145, 4, 5, '#4f78b8');
    }),
    // chair
    prop('chair', 83, 134, 18, 35, 168, (P) => {
      P.rect(86, 136, 12, 16, '#d9584a'); P.rect(86, 136, 12, 1, '#ff8a7a'); P.rect(84, 152, 16, 4, '#e86a5a'); P.rect(84, 156, 16, 3, '#9e3328'); P.rect(85, 159, 2, 9, '#9e3328'); P.rect(97, 159, 2, 9, '#9e3328');
    }),
  ],
  drawBg(P) {
    P.rect(0, 54, 120, 4, '#5f9682');
    P.rect(0, 58, 120, 3, '#b8e0cf'); P.rect(0, 61, 120, 30, '#7fb8a2');
    P.rect(38, 64, 24, 16, '#e9e1f7'); P.rect(40, 66, 20, 12, '#7fc8f0'); P.rect(49, 66, 2, 12, '#e9e1f7'); P.rect(42, 68, 5, 2, '#ffffff');
    for (let x = 0; x < 82; x += 6) for (let y = 80; y < 88; y += 4) { P.rect(x, y, 6, 4, '#f6efe0'); P.rect(x, y, 6, 1, '#d9cfb8'); P.rect(x, y, 1, 4, '#d9cfb8'); }
    P.rect(0, 86, 82, 5, '#efe9dc'); P.rect(0, 86, 82, 1, '#ffffff'); P.rect(0, 91, 82, 18, '#4f9a7a'); P.rect(0, 109, 82, 2, '#2f6b55');
    for (let x = 13; x < 82; x += 14) P.rect(x, 92, 1, 16, '#2f6b55');
    for (let x = 9; x < 82; x += 14) P.rect(x, 99, 2, 2, '#e9c46a');
    P.rect(12, 79, 12, 8, '#8a8499'); P.rect(11, 79, 14, 2, '#a8a2b8'); P.rect(16, 76, 4, 3, '#6d6684');
    P.rect(66, 79, 6, 7, '#b4583a'); P.rect(64, 73, 3, 6, '#6cbf4a'); P.rect(68, 70, 3, 9, '#4f9a3c'); P.rect(71, 74, 3, 5, '#6cbf4a');
    P.rect(84, 56, 22, 55, '#d6d0e6'); P.rect(84, 56, 22, 2, '#efeaf7'); P.rect(84, 76, 22, 1, '#a8a2b8'); P.rect(103, 62, 1, 10, '#8a8499'); P.rect(103, 80, 1, 14, '#8a8499');
    P.rect(88, 82, 4, 4, '#d9584a'); P.rect(94, 86, 4, 3, '#4f78b8'); P.rect(89, 90, 6, 5, '#f1ece2'); P.rect(90, 91, 4, 1, '#d9584a');
    P.rect(107, 60, 13, 51, '#8f5d34'); P.rect(109, 62, 11, 49, '#120e22');
    for (let y = 111; y < BOTTOM; y += 8) for (let x = 0; x < 120; x += 8) P.rect(x, y, 8, 8, ((x + y - 111) / 8) % 2 ? '#d9c79f' : '#efe3c8');
    P.tintRect(0, 111, 120, 2, '#000000', 0.25);
    aSides(P, '#4f7f6c', 54, BOTTOM);
    aFront(P, '#4f7f6c', BOTTOM - 4);
    // shadows
    P.tintRect(6, 133, 26, 2, '#000000', 0.3);
    P.tintRect(35, 152, 12, 2, '#000000', 0.3);
    P.tintRect(40, 158, 40, 14, '#000000', 0.25);
    P.tintRect(84, 168, 16, 2, '#000000', 0.2);
    // Chico's towel nest (kotipesä)
    P.ellipse(99, 230, 15, 9, '#8a74b3'); P.ellipse(99, 230, 13, 7, '#b8a6dc');
    for (let x = 88; x < 112; x += 4) P.set(x, 230, '#8a74b3');
    P.rect(86, 237, 2, 3, '#c9bfff'); P.rect(90, 238, 2, 3, '#c9bfff'); P.rect(108, 237, 2, 3, '#c9bfff');
    void spark;
  },
  freeSetup(w) {
    w.addPet('pulla', 64, 128, { spots: [[19, 152], [64, 128]] });
  },
};
