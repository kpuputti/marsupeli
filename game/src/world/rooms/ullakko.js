// Ullakko (attic), for mission 12: dark under the roof, with moonlight from
// two roof windows. Old cardboard boxes (Pilli lurks in them), a trunk, a
// rocking horse, and the hatch down the stairs at the front.
import { spark } from '../../art/pix.js';
import { prop, aSides, aFront } from '../room.js';
import { drawDark } from '../../art/dark.js';

const BOTTOM = 252;
const BOXES = [
  { x: 8, y: 118, w: 20, h: 12 }, { x: 92, y: 118, w: 22, h: 12 }, { x: 52, y: 166, w: 20, h: 12 },
  { x: 8, y: 194, w: 20, h: 12 }, { x: 94, y: 196, w: 20, h: 12 },
];
// where Pilli sits in front of each box (she is "in" it)
export const lurkSpots = BOXES.map((b) => [b.x + b.w / 2, b.y + b.h + 4]);
// where the ornaments can be
// (most next to a box, so Pilli may be lurking right there)
export const ornamentSpots = [[33, 126], [86, 126], [45, 174], [79, 174], [62, 160], [33, 202], [88, 204], [18, 146], [104, 148]];
// moonlight pools on the floor: [x, y, r]
export const moonPools = [[62, 146, 22], [26, 216, 15]];

function box(b, i) {
  return prop(`box${i}`, b.x - 1, b.y - 10, b.w + 4, b.h + 12, b.y + b.h, (P) => {
    const { x, y, w, h } = b;
    P.poly([[x, y - 4], [x + 3, y - 9], [x + w + 3, y - 9], [x + w, y - 4]], '#d3ab7e');
    P.rect(x, y - 4, w, h + 4, '#b08458'); P.rect(x, y - 4, w, 1, '#c49a6c'); P.rect(x + w, y - 6, 3, h + 3, '#8f6a45');
    P.rect(x + w / 2 - 1, y - 9, 2, 5, '#e2bd8e'); P.rect(x + 3, y + 1, w - 6, 3, '#e9e1f7'); P.rect(x + 4, y + 2, w - 8, 1, ['#d9584a', '#4f78b8', '#6cbf4a', '#e9c46a', '#8a74b3'][i]);
    P.tintRect(x, y + h, w + 2, 2, '#000000', 0.3);
  });
}

export default {
  id: 'ullakko',
  name: 'Ullakko',
  top: 56,
  bottom: BOTTOM,
  bounds: { x: 6, y: 108, w: 108, h: BOTTOM - 4 - 108 },
  music: 'ullakko',
  solids: [
    ...BOXES,
    { x: 36, y: 110, w: 22, h: 9 }, // trunk
    { x: 72, y: 112, w: 16, h: 7 }, // rocking horse
  ],
  hides: [
    { x: 36, y: 119, w: 22, h: 6, kind: 'shadow', name: 'arkun vieressä' },
  ],
  simoHides: [[47, 123]],
  zones: {
    hatch: { x: 46, y: 230, w: 28, h: 18 },
    home: { x: 46, y: 230, w: 28, h: 18 },
  },
  spawn: { toto: [60, 242], chico: [60, 242], taco: [60, 242] },
  props: [
    ...BOXES.map(box),
    prop('trunk', 35, 98, 24, 22, 119, (P) => {
      P.rect(36, 104, 22, 15, '#7a4a2a'); P.rect(36, 100, 22, 5, '#8f5d34'); P.rect(36, 100, 22, 1, '#a8693d');
      P.rect(36, 106, 22, 1, '#c9a15a'); P.rect(45, 105, 4, 4, '#e0c070'); P.rect(38, 104, 1, 15, '#5b3519'); P.rect(55, 104, 1, 15, '#5b3519');
    }),
    prop('horse', 70, 96, 20, 24, 119, (P) => {
      P.poly([[70, 118], [80, 115], [90, 118], [80, 119]], '#8f5d34');
      P.rect(74, 106, 12, 6, '#f1ece2'); P.rect(84, 100, 4, 8, '#f1ece2'); P.rect(85, 98, 4, 3, '#f1ece2'); P.set(88, 99, '#1b1a1f');
      P.rect(83, 100, 2, 6, '#d9584a'); P.rect(74, 112, 2, 4, '#f1ece2'); P.rect(84, 112, 2, 4, '#f1ece2'); P.rect(72, 106, 2, 4, '#d9584a');
    }),
  ],
  drawBg(P) {
    // under the roof: sloped boards, rafters and two roof windows
    P.rect(0, 56, 120, 52, '#3d2b22');
    for (let x = 0; x < 120; x += 6) P.rect(x, 56, 5, 52, x % 12 ? '#4a3428' : '#463126');
    P.poly([[0, 56], [30, 56], [0, 96]], '#2c1f18'); P.poly([[120, 56], [90, 56], [120, 96]], '#2c1f18');
    [10, 40, 70, 100].forEach((x) => P.rect(x, 56, 3, 52, '#5b3f2e'));
    P.rect(0, 104, 120, 4, '#2c1f18');
    // roof windows with the moon and stars
    P.rect(50, 62, 22, 18, '#8a7a6a'); P.rect(52, 64, 18, 14, '#1d2a4d'); P.rect(60, 64, 1, 14, '#8a7a6a');
    P.ellipse(55, 68, 2, 2, '#fff5b0'); P.set(66, 66, '#ffffff'); P.set(64, 73, '#ffffff'); P.set(53, 75, '#c9bfff');
    P.rect(18, 74, 14, 12, '#8a7a6a'); P.rect(20, 76, 10, 8, '#1d2a4d'); P.set(23, 78, '#ffffff'); P.set(27, 81, '#c9bfff');
    // old floor boards
    for (let y = 108, i = 0; y < BOTTOM; y += 7, i++) {
      P.rect(0, y, 120, 7, i % 2 ? '#6e5340' : '#654b39'); P.rect(0, y + 6, 120, 1, '#4a3428');
      for (let x = (i * 29) % 41; x < 120; x += 41) P.rect(x, y, 1, 6, '#4a3428');
    }
    // moonlight on the floor
    for (const [x, y, r] of moonPools) { P.tintEllipse(x, y, r, Math.round(r * 0.45), '#c9d8ff', 0.25); P.tintEllipse(x, y, Math.round(r * 0.6), Math.round(r * 0.3), '#e8eeff', 0.2); }
    // the hatch and the top of the stairs
    P.rect(46, 232, 28, 16, '#2c1f18'); P.rect(48, 234, 24, 4, '#8f5d34'); P.rect(48, 240, 24, 4, '#7a4a2a'); P.rect(46, 232, 28, 1, '#a8693d');
    // cobwebs in the corners
    P.line([2, 108], [10, 116], '#b3adc7'); P.line([2, 114], [8, 110], '#b3adc7'); P.line([118, 108], [110, 116], '#b3adc7'); P.line([118, 114], [112, 110], '#b3adc7');
    aSides(P, '#2c1f18', 56, BOTTOM);
    aFront(P, '#2c1f18', BOTTOM - 4);
    spark(P, 62, 140, '#ffffff');
  },
  // the dark: light around the guinea pigs and in the moonlight; ornaments
  // twinkle now and then, and Pilli's eyes glint from her box
  drawOver(g, w, R) {
    const holes = moonPools.map(([x, y, r]) => [x, y - 4, r * 1.4, 0.8]);
    for (const p of w.pigs) if (!p.home) holes.push([p.x, p.y - 6, p === w.pig ? 38 : 26, p === w.pig ? 1 : 0.7]);
    drawDark(g, R, holes, 0.92);
    const cy = Math.round(R.cam.y), t = R.time;
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    for (const it of w.items) {
      if (!it.glint || it.taken) continue;
      const k = (t * 1.3 + it.id * 0.37) % 2;
      if (k > 0.35) continue;
      const x = Math.round(it.x), y = Math.round(it.y - 5 - cy), c = k < 0.12 || k > 0.24 ? '#c9bfff' : '#fff5b0';
      g.fillStyle = c; g.fillRect(x, y - 2, 1, 5); g.fillRect(x - 2, y, 5, 1);
    }
    for (const p of w.pets) {
      if (p.kind !== 'pilli' || !p.lurking) continue;
      const k = (t + p.id * 0.5) % 2.6;
      if (k > 0.5 && p.state !== 'rustle') continue;
      g.fillStyle = '#d6f25a';
      g.fillRect(Math.round(p.x) - 3, Math.round(p.y - 12 - cy), 2, 1); g.fillRect(Math.round(p.x) + 2, Math.round(p.y - 12 - cy), 2, 1);
    }
    g.restore();
  },
  freeSetup(w) {
    w.addPet('pilli', lurkSpots[2][0], lurkSpots[2][1], { lurkBoxes: lurkSpots, state: 'lurk', speed: 30 });
  },
};
