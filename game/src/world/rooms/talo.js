// Talo (the whole house, finale): the living room wall with the clock and the
// front door, the cage in the corner, a row of shelves splitting the room
// with two gaps (Pulla naps in the middle one), and the play area below.
import { prop, aWall, aPlanks, aSides, aFront, cage, cageFloor, cageSolids, cageZone } from '../room.js';

const BOTTOM = 396;
const SOFA_Y = 300;
export const CAGE = [8, 108];
const SHELF_Y = 194;

const shelf = (id, x0, x1) => prop(id, x0 - 1, SHELF_Y - 16, x1 - x0 + 2, 30, SHELF_Y + 12, (P) => {
  const w = x1 - x0;
  P.rect(x0, SHELF_Y - 14, w, 2, '#b07a49'); P.rect(x0, SHELF_Y - 12, w, 22, '#8f5d34');
  P.rect(x0 + 1, SHELF_Y - 11, w - 2, 9, '#5b3519'); P.rect(x0 + 1, SHELF_Y, w - 2, 9, '#5b3519');
  // books and toys on the shelves
  for (let x = x0 + 2, i = 0; x < x1 - 4; x += 4, i++) {
    const c = ['#d9584a', '#4f78b8', '#e9c46a', '#6cbf4a', '#a8458a'][i % 5];
    P.rect(x, SHELF_Y - 10 + (i % 3 === 0 ? 1 : 0), 3, 8 - (i % 3 === 0 ? 1 : 0), c);
    if (i % 4 === 1) P.rect(x, SHELF_Y + 2, 3, 7, c);
  }
  P.rect(x0, SHELF_Y + 9, w, 3, '#6d4430');
});

export default {
  id: 'talo',
  name: 'Koko talo',
  top: 60,
  bottom: BOTTOM,
  bounds: { x: 6, y: 104, w: 108, h: BOTTOM - 4 - 104 },
  music: 'talo',
  solids: [
    ...cageSolids(...CAGE),
    { x: 88, y: 112, w: 26, h: 14 }, // armchair
    { x: 4, y: SHELF_Y, w: 48, h: 12 }, // left shelf
    { x: 74, y: SHELF_Y, w: 24, h: 12 }, // right shelf
    { x: 30, y: SOFA_Y, w: 60, h: 12 }, // sofa (back towards us)
    { x: 46, y: 370, w: 18, h: 10 }, // toy chest
  ],
  hides: [
    { id: 'chair', x: 88, y: 124, w: 26, h: 6, kind: 'shadow', name: 'nojatuolin alla' },
  ],
  zones: { home: cageZone(...CAGE), cage: cageZone(...CAGE) },
  // where the pigs sit once they are home
  cageSlots: [[16, 124], [27, 129], [20, 115]],
  // finale starting spots: Chico on the rug, Toto and Taco downstairs
  spawn: { chico: [96, 156], toto: [102, 376], taco: [16, 380] },
  gaps: { middle: [63, 200], right: [106, 200] },
  props: [
    cage(...CAGE),
    prop('armchair', 86, 96, 30, 31, 126, (P) => {
      P.rect(88, 98, 26, 14, '#4f78b8'); P.rect(88, 98, 26, 2, '#8fb0e6');
      P.rect(86, 106, 6, 18, '#2f4f86'); P.rect(110, 106, 6, 18, '#2f4f86');
      P.rect(90, 112, 22, 8, '#5d88c8'); P.rect(90, 112, 22, 1, '#8fb0e6'); P.rect(88, 120, 26, 4, '#2f4f86');
      P.rect(89, 124, 2, 2, '#3a2a22'); P.rect(111, 124, 2, 2, '#3a2a22');
    }),
    shelf('shelfL', 4, 52),
    shelf('shelfR', 74, 98),
    prop('sofa', 28, SOFA_Y - 14, 64, 28, SOFA_Y + 12, (P) => {
      P.rect(30, SOFA_Y - 12, 60, 4, '#47956c'); P.rect(30, SOFA_Y - 8, 60, 14, '#2f6b4f'); P.rect(30, SOFA_Y - 12, 60, 1, '#6cb58b');
      P.rect(28, SOFA_Y - 14, 6, 22, '#26573f'); P.rect(86, SOFA_Y - 14, 6, 22, '#26573f');
      P.rect(30, SOFA_Y + 6, 60, 4, '#26573f'); P.rect(32, SOFA_Y + 10, 2, 2, '#3a2a22'); P.rect(86, SOFA_Y + 10, 2, 2, '#3a2a22');
      for (let x = 36; x < 86; x += 10) P.rect(x, SOFA_Y - 6, 1, 10, '#26573f');
    }),
    prop('chest', 45, 360, 20, 20, 380, (P) => {
      P.rect(46, 364, 18, 14, '#c78755'); P.rect(46, 362, 18, 3, '#e0a273'); P.rect(46, 370, 18, 1, '#7a4a2a'); P.rect(53, 368, 4, 3, '#e9c46a');
      P.rect(49, 360, 4, 3, '#d9584a'); P.rect(57, 359, 3, 4, '#4f78b8');
    }),
  ],
  drawBg(P) {
    aWall(P, '#8a74b3', '#9682be', '#b8a6dc', '#5c4a7d');
    // clock: almost four
    P.ellipse(30, 80, 9, 9, '#f1ece2'); P.ellipse(30, 80, 8, 8, '#ffffff'); P.line([30, 80], [30, 74], '#1b1630'); P.line([30, 80], [35, 82], '#d9584a');
    // front door with a window: the kids are coming
    P.rect(56, 66, 24, 37, '#8f5d34'); P.rect(58, 68, 20, 35, '#a8754f'); P.rect(62, 72, 12, 8, '#7fc8f0'); P.rect(74, 86, 2, 3, '#e9c46a');
    aPlanks(P, '#c99a63', '#d4a66d', '#a87a48', 103, BOTTOM);
    // rug for Chico
    P.ellipse(84, 152, 26, 10, '#d9584a'); P.ellipse(84, 152, 22, 8, '#e9796a');
    // lower play rug
    P.ellipse(56, 262, 34, 16, '#4f78b8'); P.ellipse(56, 262, 30, 13, '#6f98d8'); P.ellipse(56, 262, 18, 7, '#4f78b8');
    cageFloor(P, ...CAGE);
    aSides(P, '#5c4a7d', 64, BOTTOM);
    aFront(P, '#5c4a7d', BOTTOM - 4);
    P.tintRect(4, SHELF_Y + 12, 48, 3, '#000000', 0.25);
    P.tintRect(74, SHELF_Y + 12, 24, 3, '#000000', 0.25);
    P.tintRect(88, 126, 26, 3, '#000000', 0.25);
    P.tintRect(30, SOFA_Y + 12, 60, 3, '#000000', 0.25);
    // a cosy corner downstairs
    P.ellipse(60, 346, 30, 12, '#a8458a'); P.ellipse(60, 346, 26, 10, '#c968a8');
  },
  freeSetup(w) {
    w.addPet('tikva', 60, 150, { route: [[60, 150], [40, 170], [80, 170]], sight: 0 });
    w.addPet('pulla', 63, 204, { spots: [] , solid: true, box: [22, 7] });
  },
};
