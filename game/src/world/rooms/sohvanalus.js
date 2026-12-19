// Sohvan alus (under the sofa): a dark, dusty secret place. The open front
// edge (bottom) lets light in, and Taika's nose.
import { mixHex } from '../../art/pix.js';
import { prop } from '../room.js';

const BOTTOM = 252;
export const EDGE = 244;
const LEGS = [[8, 104], [104, 104], [8, 226], [104, 226], [56, 160]];

export default {
  id: 'sohvanalus',
  name: 'Sohvan alus',
  top: 64,
  bottom: BOTTOM,
  bounds: { x: 6, y: 104, w: 108, h: EDGE - 4 - 104 },
  music: 'sohvanalus',
  dark: true,
  solids: LEGS.map(([x, y]) => ({ x, y: y + 6, w: 8, h: 6 })),
  hides: [],
  zones: {
    exit: { x: 4, y: 150, w: 16, h: 34 },
    home: { x: 4, y: 150, w: 16, h: 34 },
  },
  spawn: { toto: [14, 168], chico: [14, 172], taco: [14, 164] },
  props: LEGS.map(([x, y], i) => prop(`leg${i}`, x, y - 30, 8, 42, y + 12, (P) => {
    P.rect(x, y - 30, 8, 42, '#8f5d34'); P.rect(x, y - 30, 2, 42, '#b07a49'); P.rect(x + 1, y + 8, 6, 4, '#7a4a2a');
  })),
  drawBg(P) {
    // the underside of the sofa (top): fabric and springs
    P.rect(0, 64, 120, 40, '#1f4a36');
    for (let x = 4; x < 120; x += 14) for (let y = 70; y < 100; y += 10) { P.ellipse(x + 5, y, 5, 3, '#26573f'); P.rect(x + 2, y, 6, 1, '#2f6b4f'); }
    P.rect(0, 100, 120, 4, '#163a2a');
    // floor, darker at the back
    for (let y = 104, i = 0; y < EDGE; y += 6, i++) {
      const t = (y - 104) / (EDGE - 104);
      const a = mixHex('#2a1f2e', '#8a5f3c', t * t), b = mixHex('#2e2232', '#93653f', t * t), seam = mixHex('#1a1320', '#6b4528', t * t);
      P.rect(0, y, 120, 6, i % 2 ? a : b); P.rect(0, y + 5, 120, 1, seam);
      for (let x = (i * 23) % 37; x < 120; x += 37) P.rect(x, y, 1, 5, seam);
    }
    // the open side (exit) on the left lets a little light in
    P.tintPoly([[0, 148], [14, 152], [14, 186], [0, 190]], '#fff6c8', 0.25);
    P.rect(0, 104, 3, EDGE - 104, '#163a2a'); P.rect(117, 104, 3, EDGE - 104, '#163a2a');
    P.rect(0, 150, 3, 36, '#3a2a22');
    // the front edge with fringe: light comes in here
    P.rect(0, EDGE, 120, 3, '#1f4a36');
    for (let x = 0; x < 120; x += 3) { P.rect(x, EDGE + 3, 2, 3, '#1f4a36'); if (x % 9 === 0) P.rect(x, EDGE + 6, 2, 2, '#e9c46a'); }
    P.rect(0, EDGE + 8, 120, BOTTOM - EDGE - 8, '#c99461');
  },
  freeSetup(w) {
    w.addPet('nose', 60, EDGE, { edge: EDGE, firstAt: 5 });
  },
};
