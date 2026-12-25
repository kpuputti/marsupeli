// Etupiha (front yard in winter), from the storyboard's mission 13 scene: the
// red house front with the door and porch, the bird feeder on its pole, the
// snowman, a spruce and a sled. Deep snow is slow; the trodden path from the
// porch and your own tracks (walked twice) are fast (room.snow).
import { spark } from '../../art/pix.js';
import { prop, aFront } from '../room.js';

const BOTTOM = 252;
export const FEEDER = { x: 100, y: 84, gx: 96, gy: 120 };
// the trodden path from the porch, around the snowman, down to the gate
export const PATH = [[58, 112], [46, 132], [38, 158], [44, 186], [64, 208], [88, 226], [100, 248]];
const PATH_R = 6;

export function onPath(x, y) {
  for (let i = 0; i < PATH.length - 1; i++) {
    const [ax, ay] = PATH[i], [bx, by] = PATH[i + 1];
    const vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy;
    const t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / l2));
    if (Math.hypot(x - ax - vx * t, y - ay - vy * t) < PATH_R) return true;
  }
  return false;
}

export const SNOWMAN = [70, 170];

export default {
  id: 'etupiha',
  name: 'Etupiha',
  top: 54,
  bottom: BOTTOM,
  bounds: { x: 4, y: 110, w: 112, h: BOTTOM - 4 - 110 },
  outdoor: true,
  feeder: FEEDER,
  snow: { deep: 0.55, path: onPath },
  music: 'etupiha',
  solids: [
    { x: 58, y: 162, w: 24, h: 9 }, // snowman
    { x: 98, y: 112, w: 4, h: 4 }, // feeder pole
    { x: 4, y: 124, w: 18, h: 10 }, // spruce
    { x: 12, y: 210, w: 20, h: 7 }, // sled
  ],
  hides: [
    { x: 4, y: 134, w: 18, h: 6, kind: 'shadow', name: 'kuusen alla' },
  ],
  simoHides: [[13, 138]],
  zones: {
    porch: { x: 44, y: 110, w: 28, h: 10 },
    home: { x: 44, y: 110, w: 28, h: 10 },
    nose: { x: 54, y: 171, w: 32, h: 12 },
  },
  spawn: { toto: [58, 116], chico: [52, 116], taco: [64, 116] },
  props: [
    prop('feeder', 88, 64, 24, 52, 116, (P) => {
      P.rect(99, 78, 2, 36, '#5b3519'); P.poly([[90, 78], [100, 70], [110, 78]], '#d9584a'); P.rect(90, 77, 20, 1, '#ffffff');
      P.rect(92, 78, 16, 5, '#a8754f'); P.rect(93, 83, 14, 1, '#f4d58d'); P.rect(94, 82, 2, 1, '#2c2a31'); P.rect(103, 82, 2, 1, '#2c2a31');
      P.tintEllipse(100, 115, 5, 1, '#5a7a9a', 0.3);
    }),
    prop('snowman', 54, 118, 32, 54, 171, (P) => {
      P.tintEllipse(70, 172, 15, 3, '#5a7a9a', 0.25);
      P.ellipse(70, 162, 13, 10, '#c8d6e6'); P.ellipse(69, 161, 12, 9, '#ffffff');
      P.ellipse(70, 145, 10, 8, '#c8d6e6'); P.ellipse(69, 144, 9, 7, '#ffffff');
      P.ellipse(70, 131, 8, 7, '#c8d6e6'); P.ellipse(69, 130, 7, 6, '#ffffff');
      P.rect(62, 137, 16, 3, '#d9372b'); P.rect(72, 139, 3, 6, '#d9372b');
      P.set(67, 129, '#1d1e2b'); P.set(72, 129, '#1d1e2b'); [[68, 144], [68, 148], [68, 152]].forEach(([x, y]) => P.set(x, y, '#1d1e2b'));
      P.line([60, 144], [50, 136], '#5b3519'); P.line([79, 144], [86, 138], '#5b3519');
      P.rect(64, 121, 12, 3, '#2c2a31'); P.rect(66, 116, 8, 5, '#2c2a31'); P.rect(66, 120, 8, 1, '#d9372b');
    }),
    prop('spruce', 2, 92, 22, 44, 134, (P) => {
      P.rect(11, 126, 4, 8, '#5b3519');
      [[13, 92, 5], [13, 100, 8], [13, 110, 10], [13, 119, 11]].forEach(([x, y, r]) => { P.poly([[x, y], [x - r, y + 10], [x + r, y + 10]], '#2f5a3e'); P.rect(x - r + 2, y + 9, r * 2 - 4, 1, '#ffffff'); });
      P.set(13, 92, '#ffffff'); P.set(12, 93, '#ffffff');
    }),
    prop('sled', 10, 200, 24, 18, 217, (P) => {
      P.rect(12, 206, 20, 4, '#d9584a'); P.rect(12, 206, 20, 1, '#ff8a7a'); P.rect(13, 210, 2, 4, '#5b3519'); P.rect(29, 210, 2, 4, '#5b3519');
      P.rect(10, 214, 23, 1, '#8a8499'); P.rect(32, 211, 2, 3, '#8a8499'); P.line([12, 206], [8, 202], '#c9a15a');
    }),
  ],
  drawBg(P) {
    // the red house front with the door, a window and a wreath
    P.rect(0, 54, 120, 4, '#eef4fb'); P.rect(0, 58, 120, 46, '#a8463a'); for (let y = 62; y < 104; y += 5) P.rect(0, y, 120, 1, '#8f3a30');
    P.rect(8, 66, 26, 20, '#f1ece2'); P.rect(10, 68, 22, 16, '#ffe9a6'); P.rect(20, 68, 2, 16, '#f1ece2'); P.rect(10, 75, 22, 1, '#f1ece2');
    P.rect(46, 62, 22, 40, '#f1ece2'); P.rect(48, 64, 18, 38, '#4f9a7a'); P.rect(63, 82, 2, 3, '#e9c46a');
    P.ellipse(57, 72, 5, 5, '#2f6b3a'); P.ellipse(57, 72, 2.5, 2.5, '#4f9a7a'); P.rect(55, 76, 4, 2, '#d9372b');
    // porch steps and the door mat
    P.rect(42, 102, 32, 3, '#a8a2b8'); P.rect(40, 105, 36, 4, '#8a8499');
    // snow
    P.rect(0, 109, 120, BOTTOM - 109, '#f4f8fc');
    for (let i = 0; i < 140; i++) P.set((i * 37) % 120, 112 + ((i * 53) % (BOTTOM - 116)), '#e1eaf5');
    [[98, 150, 16, 6], [26, 236, 16, 6], [104, 200, 12, 5]].forEach(([x, y, rx, ry]) => { P.ellipse(x, y + 2, rx, ry, '#d5e3f2'); P.ellipse(x, y, rx, ry - 1, '#ffffff'); });
    // the trodden path
    for (let y = 109; y < BOTTOM; y++) for (let x = 0; x < 120; x++) if (onPath(x, y)) P.set(x, y, (x + y) % 5 ? '#dbe5f0' : '#cfdbe8');
    P.rect(44, 109, 28, 9, '#7a5a30'); P.rect(46, 110, 24, 7, '#a8853f'); for (let x = 48; x < 70; x += 3) P.rect(x, 111, 1, 5, '#8f6d34');
    aFront(P, '#c8d6e6', BOTTOM - 4);
    spark(P, 90, 236, '#ffffff'); spark(P, 20, 172, '#ffffff');
  },
  // your tracks in the snow: footprints, and a trodden strip where you walked twice
  drawFloor(g, w) {
    if (!w.tracks) return;
    for (const [k, n] of w.tracks) {
      const x = (k >> 8) * 4, y = (k & 255) * 4;
      if (onPath(x + 2, y + 2)) continue;
      if (n >= 2) { g.fillStyle = '#dbe5f0'; g.fillRect(x, y, 4, 4); }
      else { g.fillStyle = '#c9d8e8'; g.fillRect(x + 1, y + 1, 1, 1); }
    }
  },
  freeSetup(w) {
    w.addPet('taika', 90, 190, { bounder: true, speed: 30 });
  },
};
