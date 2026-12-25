// Olohuone (living room), from the storyboard's mission 1 scene.
import { pel, spark, sp } from '../../art/pix.js';
import { pullaLying } from '../../art/figures.js';
import { prop, aWall, aPlanks, aSides, aFront, cage, cageFloor, cageSolids, cageZone } from '../room.js';

const BOTTOM = 262;
const CAGE = [80, 222];

export default {
  id: 'olohuone',
  name: 'Olohuone',
  top: 60,
  bottom: BOTTOM,
  bounds: { x: 6, y: 104, w: 108, h: BOTTOM - 4 - 104 },
  // Toopertti's window: x, his sill height on the wall, and where pets gather below
  windows: [{ x: 21, wy: 90, fy: 128 }],
  music: 'olohuone',
  solids: [
    { x: 8, y: 112, w: 22, h: 9 }, // hay bale
    { x: 36, y: 103, w: 48, h: 12 }, // sofa
    { x: 101, y: 104, w: 14, h: 12 }, // plant
    { x: 8, y: 166, w: 22, h: 10 }, // cardboard box
    { x: 47, y: 148, w: 2, h: 3 }, { x: 71, y: 148, w: 2, h: 3 }, // table legs
    ...cageSolids(...CAGE),
  ],
  hides: [
    { x: 4, y: 160, w: 32, h: 24, kind: 'box', at: [19, 174], name: 'laatikko' },
    { x: 46, y: 140, w: 28, h: 11, kind: 'shadow', name: 'pöydän alla' },
    { x: 38, y: 114, w: 44, h: 5, kind: 'shadow', name: 'sohvan alla' },
  ],
  zones: {
    hay: { x: 2, y: 104, w: 36, h: 28 },
    home: cageZone(...CAGE),
    door: { x: 92, y: 104, w: 22, h: 10 },
  },
  spawn: { taco: [97, 238], toto: [92, 238], chico: [102, 238] },
  props: [
    // sofa against the back wall (Pulla sleeps on it in mission 1)
    prop('sofa', 36, 86, 48, 31, 115, (P) => {
      P.rect(38, 86, 44, 2, '#6cb58b'); P.rect(38, 88, 44, 12, '#2f6b4f');
      P.rect(38, 100, 44, 7, '#47956c'); P.rect(38, 100, 44, 1, '#6cb58b'); P.rect(59, 100, 1, 7, '#2f6b4f');
      P.rect(38, 107, 44, 6, '#2f6b4f'); P.rect(36, 92, 6, 21, '#26573f'); P.rect(78, 92, 6, 21, '#26573f'); P.rect(36, 92, 6, 1, '#47956c'); P.rect(78, 92, 6, 1, '#47956c');
      P.rect(40, 113, 2, 2, '#3a2a22'); P.rect(78, 113, 2, 2, '#3a2a22');
    }),
    // plant
    prop('plant', 99, 86, 18, 31, 116, (P) => {
      P.rect(102, 106, 12, 10, '#b4583a'); P.rect(101, 104, 14, 3, '#c96b4a'); P.rect(102, 114, 12, 2, '#8f4129');
      [[104, 92, 3, 12], [108, 88, 3, 16], [112, 94, 3, 10], [100, 97, 3, 7], [115, 99, 3, 5]].forEach(([x, y, w, h], i) => P.rect(x, y, w, h, i % 2 ? '#3e7d3a' : '#6cbf4a'));
    }),
    // hay bale (goal of mission 1)
    prop('hay', 6, 104, 26, 18, 121, (P) => {
      P.rect(8, 107, 22, 5, '#f4dc8a'); P.rect(8, 112, 22, 9, '#d9b04f');
      for (let x = 10; x < 30; x += 4) P.rect(x, 112, 1, 9, '#b89036');
      P.rect(8, 115, 22, 1, '#a07c2c');
      [[10, 106], [15, 105], [22, 106], [27, 105]].forEach(([x, y]) => P.set(x, y, '#fff0b0'));
    }),
    // coffee table: guinea pigs fit under it
    prop('table', 45, 133, 30, 19, 151, (P) => {
      P.rect(46, 136, 28, 7, '#c78755'); P.rect(46, 136, 28, 1, '#e0a273'); P.rect(46, 143, 28, 4, '#7a4a2a'); P.rect(47, 147, 2, 4, '#5b3519'); P.rect(71, 147, 2, 4, '#5b3519');
      P.ellipse(53, 139.5, 4, 2, '#f1ece2'); P.rect(52, 139, 3, 1, '#6cbf4a'); P.rect(64, 136, 3, 4, '#d9584a'); P.rect(64, 136, 3, 1, '#f1ece2');
    }, { seeThrough: true }),
    // cardboard box (hiding spot)
    prop('box', 8, 155, 23, 22, 176, (P) => {
      P.poly([[8, 160], [12, 155], [30, 155], [26, 160]], '#e2bd8e');
      P.rect(8, 160, 20, 4, '#d3ab7e'); P.rect(8, 164, 20, 12, '#c49a6c'); P.rect(8, 168, 20, 1, '#a37a4f'); P.rect(26, 160, 4, 16, '#a8835a');
      P.rect(12, 161, 12, 2, '#5b4330');
    }),
    cage(...CAGE),
  ],
  // Pulla asleep on the sofa: part of the room in missions 1 (she never moves there)
  drawBg(P) {
    aWall(P, '#5c4a7d', '#665392', '#8a74b3', '#3e3158');
    // window, picture, door
    P.rect(8, 71, 26, 20, '#e9e1f7'); P.rect(10, 73, 22, 16, '#7fc8f0'); P.rect(10, 83, 22, 6, '#a8dcf5'); P.rect(20, 73, 2, 16, '#e9e1f7'); P.rect(10, 80, 22, 1, '#e9e1f7');
    P.rect(13, 75, 6, 2, '#ffffff'); P.rect(12, 76, 9, 2, '#ffffff');
    P.rect(6, 91, 30, 2, '#c9bfe9');
    P.rect(44, 73, 16, 12, '#c9a15a'); P.rect(45, 74, 14, 10, '#9fd8f5'); P.poly([[45, 84], [51, 77], [56, 84]], '#4f9a3c'); P.poly([[51, 84], [56, 79], [59, 84]], '#6cbf4a'); P.rect(55, 75, 2, 2, '#ffe14d');
    P.rect(93, 69, 20, 34, '#3a2a22'); P.rect(95, 71, 16, 32, '#120e22'); P.rect(95, 71, 3, 32, '#2a2140');
    aPlanks(P, '#b07a49', '#b9824f', '#8f5d34', 103, BOTTOM);
    aSides(P, '#3e3158', 64, BOTTOM);
    aFront(P, '#3e3158', BOTTOM - 4);
    P.tintPoly([[8, 103], [36, 103], [46, 130], [14, 130]], '#fff6c8', 0.18);
    // rug
    P.ellipse(60, 152, 46, 20, '#2f4f86'); P.ellipse(60, 152, 43, 18, '#4f78b8'); P.ellipse(60, 152, 34, 13, '#d9c27a'); P.ellipse(60, 152, 32, 12, '#4f78b8'); P.ellipse(60, 152, 12, 5, '#7fa4dd');
    // furniture shadows
    P.tintRect(36, 115, 48, 2, '#000000', 0.25);
    P.tintRect(7, 121, 24, 2, '#000000', 0.25);
    P.tintRect(46, 143, 28, 9, '#000000', 0.28);
    P.tintRect(8, 176, 23, 2, '#000000', 0.25);
    cageFloor(P, ...CAGE);
  },
  decor: {
    pullaOnSofa(P) { P.feet(sp(pullaLying(), 20), 62, 104, false); },
    pel, spark,
  },
  freeSetup(w) {
    w.addPet('pulla', 62, 104, { spots: [], zBoost: 12, noShadow: true });
  },
};
