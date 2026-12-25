// Sprite cache: figures are rasterised once into small canvases.
import { pixelCells, PAL, pigFig, tikvaSide, taikaSide, pullaLying, pilliSitting, simoSide, tooperttiSide, hatFig } from './figures.js';
import { Pix, makeCanvas, rgbOf, spark } from './pix.js';

const cache = new Map();

export function cellsToCanvas(cells) {
  const h = cells.length, w = cells[0].length;
  const c = makeCanvas(w, h), ctx = c.getContext('2d'), im = ctx.createImageData(w, h);
  cells.forEach((row, j) => row.forEach((col, i) => {
    if (!col) return;
    const [r, g, b] = rgbOf(col), k = (j * w + i) * 4;
    im.data[k] = r; im.data[k + 1] = g; im.data[k + 2] = b; im.data[k + 3] = 255;
  }));
  ctx.putImageData(im, 0, 0);
  return c;
}

const cached = (key, make) => { let v = cache.get(key); if (!v) { v = make(); cache.set(key, v); } return v; };

// Walk frame 1 moves the feet, so the pig seems to patter along.
function stepFeet(fig) {
  return { ...fig, under: fig.under.map((p, i) => (p.t === 'e' ? { ...p, x: p.x + (i === 0 ? 10 : -10), y: p.y - 2 } : p)) };
}

export const PIG_COLS = 20;
export function pigSprite(name, hat, flip = false, frame = 0, cols = PIG_COLS) {
  return cached(`pig:${name}:${hat}:${flip}:${frame}:${cols}`, () => {
    let fig = pigFig(name, hat);
    if (frame) fig = stepFeet(fig);
    return cellsToCanvas(pixelCells(fig, PAL.pixel, cols, { flip }));
  });
}

export function hatSprite(key, cols = 30) {
  return cached(`hat:${key}:${cols}`, () => {
    const cells = pixelCells(hatFig(key), PAL.pixel, cols);
    // crop to content
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    cells.forEach((row, j) => row.forEach((c, i) => { if (c) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); } }));
    return cellsToCanvas(cells.slice(y0, y1 + 1).map((r) => r.slice(x0, x1 + 1)));
  });
}

const PETFIG = {
  tikva: () => tikvaSide(),
  taika: () => taikaSide(),
  pulla: () => pullaLying(),
  pullaAwake: () => pullaLying({ open: true }),
  pilli: () => pilliSitting(),
  simo: () => simoSide(),
  simoWalk: () => legStep(simoSide()),
  simoSniff: () => simoSide({ sniff: true }),
  toopertti: () => tooperttiSide(),
  tooFly: () => tooperttiSide({ fly: true }),
  tooFlap: () => tooperttiSide({ fly: true, flap: true }),
};
// Simo's walk frame: front and back legs swap a little.
function legStep(fig) {
  return { ...fig, sil: fig.sil.map((p, i) => (i < 4 && p.t === 'p' ? { ...p, pts: p.pts.map(([x, y], k) => [x + (k >= 2 ? (i % 2 ? -10 : 10) : 0), y]) } : p)) };
}
const PETCOLS = { tikva: 29, taika: 34, pulla: 21, pullaAwake: 21, pilli: 15, simo: 24, simoWalk: 24, simoSniff: 24, toopertti: 10, tooFly: 10, tooFlap: 10 };
export function petSprite(kind, flip = false, cols = PETCOLS[kind]) {
  return cached(`pet:${kind}:${flip}:${cols}`, () => cellsToCanvas(pixelCells(PETFIG[kind](), PAL.pixel, cols, { flip })));
}

// Character art for the HAHMOT screens, at any size.
const CHARFIG = { tikva: tikvaSide, taika: taikaSide, pulla: pullaLying, pilli: pilliSitting, simo: simoSide, toopertti: tooperttiSide };
const CHARCOLS = { tikva: 30, taika: 34, pulla: 28, pilli: 18, simo: 26, toopertti: 14 };
export function charArt(id, scale = 1, opts = {}) {
  const fig = CHARFIG[id] ? CHARFIG[id](opts) : pigFig(id, null);
  const cols = Math.round((CHARCOLS[id] || 30) * scale);
  return cellsToCanvas(pixelCells(fig, PAL.pixel, cols));
}

// Bigger art (select screen, wardrobe, reward): a canvas at any column count.
export function pigPortrait(name, hat, cols = 30, flip = false) {
  return cellsToCanvas(pixelCells(pigFig(name, hat), PAL.pixel, cols, { flip }));
}

// ---------- items ----------
const ITEMS = {
  hay: [12, 8, (P) => { P.rect(1, 3, 10, 4, '#d9b04f'); P.rect(2, 2, 8, 2, '#f4dc8a'); [[1, 1], [4, 0], [7, 1], [10, 2]].forEach(([x, y]) => P.rect(x, y, 1, 3, '#f4dc8a')); P.rect(1, 6, 10, 1, '#a07c2c'); }],
  cucumber: [11, 5, (P) => { P.rect(0, 1, 10, 3, '#3c7f2e'); P.rect(1, 1, 8, 1, '#7fcf5f'); P.set(10, 2, '#2a5a20'); P.set(3, 2, '#7fcf5f'); P.set(6, 3, '#2a5a20'); }],
  carrot: [11, 6, (P) => { P.poly([[0, 3], [8, 0], [8, 5]], '#f08a2c'); P.rect(4, 2, 3, 1, '#ffb46b'); P.rect(8, 1, 2, 2, '#4f9a3c'); P.rect(9, 0, 2, 2, '#6cbf4a'); P.rect(8, 3, 2, 2, '#6cbf4a'); }],
  pepper: [7, 7, (P) => { P.ellipse(3.5, 4, 3.5, 3, '#d9584a'); P.rect(2, 2, 1, 2, '#ff9a8a'); P.rect(3, 0, 1, 2, '#4f9a3c'); }],
  golden: [14, 8, (P) => { P.poly([[0, 5], [10, 1], [10, 8]], '#e0a920'); P.poly([[2, 5], [10, 2], [10, 5]], '#ffd23f'); P.rect(6, 3, 3, 1, '#fff5b0'); P.rect(10, 2, 2, 3, '#6cbf4a'); P.rect(12, 0, 2, 3, '#4f9a3c'); P.rect(11, 5, 2, 2, '#6cbf4a'); }],
  coin: [7, 5, (P) => { P.ellipse(3.5, 2.5, 3.5, 2.5, '#c99a1a'); P.ellipse(3.5, 2, 3, 2, '#ffd23f'); P.set(2, 1, '#fff5b0'); P.set(3, 1, '#fff5b0'); }],
  sock: [9, 9, (P) => { P.rect(3, 0, 5, 6, '#f1ece2'); P.rect(3, 1, 5, 1, '#d9584a'); P.rect(0, 5, 8, 4, '#f1ece2'); P.rect(0, 5, 2, 4, '#d9584a'); P.rect(3, 3, 5, 1, '#d9584a'); }],
  lego: [8, 6, (P) => { P.rect(0, 2, 8, 4, '#4f78b8'); P.rect(1, 0, 2, 2, '#4f78b8'); P.rect(5, 0, 2, 2, '#4f78b8'); P.rect(0, 2, 8, 1, '#8fb0e6'); }],
  button: [5, 5, (P) => { P.ellipse(2.5, 2.5, 2.5, 2.5, '#d96bb0'); P.set(1, 2, '#3a3358'); P.set(3, 2, '#3a3358'); }],
  dandelion: [7, 9, (P) => { P.rect(3, 4, 1, 5, '#3f7f2f'); P.set(2, 6, '#4f9a3c'); P.set(4, 7, '#4f9a3c'); P.ellipse(3.5, 3, 3.5, 3, '#ffd23f'); P.set(3, 3, '#e0a920'); P.set(2, 1, '#fff5b0'); }],
  leaf: [8, 5, (P) => { P.poly([[0, 4], [4, 0], [8, 2], [4, 5]], '#6cbf4a'); P.line([1, 4], [7, 2], '#3e7d3a'); }],
  clover: [7, 6, (P) => { P.ellipse(2, 2, 2, 2, '#4f9a3c'); P.ellipse(5, 2, 2, 2, '#4f9a3c'); P.ellipse(3.5, 4, 2, 2, '#62b244'); P.set(3, 5, '#2f6b3a'); }],
  snack: [6, 5, (P) => { P.ellipse(3, 2.5, 3, 2.5, '#7fcf5f'); P.ellipse(3, 2.5, 2, 1.5, '#c9efb0'); P.set(3, 2, '#3c7f2e'); }],
  yarn: [11, 11, (P) => { P.ellipse(5.5, 5.5, 5.5, 5.5, '#a8458a'); P.ellipse(5.5, 5, 4.6, 4.6, '#d96bb0'); P.line([1, 3], [9, 8], '#f29ad0'); P.line([2, 8], [8, 2], '#f29ad0'); P.line([4, 1], [5, 10], '#f29ad0'); }],
  yarnBlue: [11, 11, (P) => { P.ellipse(5.5, 5.5, 5.5, 5.5, '#2f4f86'); P.ellipse(5.5, 5, 4.6, 4.6, '#4f78b8'); P.line([1, 3], [9, 8], '#8fb0e6'); P.line([2, 8], [8, 2], '#8fb0e6'); P.line([4, 1], [5, 10], '#8fb0e6'); }],
  yarnYellow: [11, 11, (P) => { P.ellipse(5.5, 5.5, 5.5, 5.5, '#c99a1a'); P.ellipse(5.5, 5, 4.6, 4.6, '#ffd23f'); P.line([1, 3], [9, 8], '#fff5b0'); P.line([2, 8], [8, 2], '#fff5b0'); P.line([4, 1], [5, 10], '#fff5b0'); }],
  dust: [14, 10, (P) => { P.ellipse(7, 5.5, 7, 4.5, '#6d6684'); P.ellipse(7, 4.5, 6, 3.6, '#8d86a3'); [[3, 3], [8, 2], [11, 5], [2, 6], [6, 6]].forEach(([x, y]) => P.set(x, y, '#b3adc7')); }],
  seed: [4, 3, (P) => { P.rect(0, 0, 4, 3, '#2c2a31'); P.rect(1, 0, 2, 1, '#e9e1f7'); P.set(3, 2, '#1b1a1f'); }],
  hayCube: [8, 7, (P) => { P.rect(0, 1, 8, 6, '#c7cf5a'); P.rect(0, 1, 8, 1, '#e6ec8f'); P.rect(3, 2, 1, 5, '#9aa83c'); P.rect(6, 2, 1, 5, '#9aa83c'); P.set(1, 0, '#e6ec8f'); P.set(5, 0, '#e6ec8f'); }],
  giftRed: [9, 8, (P) => { P.rect(0, 2, 9, 6, '#d9584a'); P.rect(0, 2, 9, 1, '#ff8a7a'); P.rect(4, 2, 1, 6, '#ffe14d'); P.rect(0, 4, 9, 1, '#ffe14d'); P.rect(2, 0, 2, 2, '#ffe14d'); P.rect(5, 0, 2, 2, '#ffe14d'); }],
  giftGreen: [9, 8, (P) => { P.rect(0, 2, 9, 6, '#4f9a3c'); P.rect(0, 2, 9, 1, '#8fd16f'); P.rect(4, 2, 1, 6, '#d9372b'); P.rect(0, 4, 9, 1, '#d9372b'); P.rect(2, 0, 2, 2, '#d9372b'); P.rect(5, 0, 2, 2, '#d9372b'); }],
  giftBlue: [9, 8, (P) => { P.rect(0, 2, 9, 6, '#4f78b8'); P.rect(0, 2, 9, 1, '#8fb0e6'); P.rect(4, 2, 1, 6, '#f1ece2'); P.rect(0, 4, 9, 1, '#f1ece2'); P.rect(2, 0, 2, 2, '#f1ece2'); P.rect(5, 0, 2, 2, '#f1ece2'); }],
  mound: [14, 7, (P) => { P.ellipse(7, 4.5, 7, 2.5, '#c8d6e6'); P.ellipse(7, 3.5, 6, 3, '#ffffff'); P.rect(4, 2, 3, 1, '#f4f8fc'); P.set(10, 5, '#b9c8da'); }],
  ornRed: [7, 9, (P) => { P.rect(2, 0, 3, 2, '#c9bfe9'); P.ellipse(3.5, 5.5, 3.5, 3.5, '#d9584a'); P.rect(1, 4, 2, 2, '#ff9a8a'); P.rect(0, 6, 7, 1, '#ffd23f'); }],
  ornGold: [7, 9, (P) => { P.rect(2, 0, 3, 2, '#c9bfe9'); P.ellipse(3.5, 5.5, 3.5, 3.5, '#e0a920'); P.rect(1, 4, 2, 2, '#fff5b0'); P.rect(0, 6, 7, 1, '#d9584a'); }],
  ornBlue: [7, 9, (P) => { P.rect(2, 0, 3, 2, '#c9bfe9'); P.ellipse(3.5, 5.5, 3.5, 3.5, '#4f78b8'); P.rect(1, 4, 2, 2, '#bfe3ff'); P.rect(0, 6, 7, 1, '#f1ece2'); }],
  papana: [3, 2, (P) => { P.rect(0, 0, 3, 2, '#4a2e1c'); P.set(0, 0, '#7a5236'); P.set(2, 1, '#2a180c'); }],
  bag: [16, 14, (P) => { P.rect(1, 4, 14, 10, '#7a4a2a'); P.rect(1, 4, 14, 2, '#a8693d'); P.rect(5, 0, 6, 1, '#5b3519'); P.rect(4, 1, 1, 4, '#5b3519'); P.rect(11, 1, 1, 4, '#5b3519'); P.rect(6, 8, 4, 2, '#e9c46a'); }],
};
export function itemSprite(kind) {
  return cached(`item:${kind}`, () => {
    const [w, h, draw] = ITEMS[kind] || ITEMS.snack;
    const P = new Pix(w + 2, h + 2, null, -1, -1);
    draw(P);
    // outline
    const o = new Pix(w + 2, h + 2, null, -1, -1);
    for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
      const c = P.get(x, y);
      if (c) o.set(x, y, c);
      else if (P.get(x - 1, y) || P.get(x + 1, y) || P.get(x, y - 1) || P.get(x, y + 1)) o.set(x, y, '#2a1d17');
    }
    return o.toCanvas();
  });
}

export function sparkSprite(color = '#ffe14d') {
  return cached(`spark:${color}`, () => { const P = new Pix(5, 5, null, -2, -2); spark(P, 0, 0, color); return P.toCanvas(); });
}

export function heartSprite(color = '#ff5d8f') {
  return cached(`heart:${color}`, () => {
    const P = new Pix(7, 6);
    ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'].forEach((row, j) => [...row].forEach((ch, i) => { if (ch === 'X') P.set(i, j, color); }));
    if (color === '#ff5d8f') P.set(1, 1, '#ffffff');
    return P.toCanvas();
  });
}

// Head close-up for portraits (the storyboard's headOf crop).
export function pigHead(name, hat) {
  const full = pigPortrait(name, hat, 30);
  const top = hat ? 0 : 0, h = Math.min(full.height, hat ? 19 : 17);
  const c = makeCanvas(16, h);
  c.getContext('2d').drawImage(full, 17, top, 16, h, 0, 0, 16, h);
  return c;
}
