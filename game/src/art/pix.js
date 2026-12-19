// A tiny pixel canvas, ported from storyboard/pixel.js. Rooms and props are
// drawn into it once and turned into canvases; nothing here runs per frame.
import { hexToRgb, rgbToHex, shade, pixelCells, PAL } from './figures.js';

const _rgb = {};
export const rgbOf = (h) => (_rgb[h] ||= hexToRgb(h));
export const mixHex = (a, b, t) => {
  const A = rgbOf(a), B = rgbOf(b);
  return rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
};

export class Pix {
  // ox, oy: world position of the top-left pixel, so drawing code can use world coordinates.
  constructor(w, h, bg = null, ox = 0, oy = 0) {
    this.w = w; this.h = h; this.ox = ox; this.oy = oy;
    this.d = new Array(w * h).fill(bg);
  }
  set(x, y, c) {
    x = Math.floor(x) - this.ox; y = Math.floor(y) - this.oy;
    if (c && x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c;
  }
  get(x, y) {
    x = Math.floor(x) - this.ox; y = Math.floor(y) - this.oy;
    return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : null;
  }
  tintPx(x, y, c, a) {
    x = Math.floor(x) - this.ox; y = Math.floor(y) - this.oy;
    if (x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[y * this.w + x]) this.d[y * this.w + x] = mixHex(this.d[y * this.w + x], c, a);
  }
  rect(x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, c); return this; }
  tintRect(x, y, w, h, c, a) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.tintPx(i, j, c, a); }
  _scan(pts, fn) {
    const y0 = Math.floor(Math.min(...pts.map((p) => p[1]))), y1 = Math.ceil(Math.max(...pts.map((p) => p[1])));
    for (let y = y0; y < y1; y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + ((yc - a[1]) * (b[0] - a[0])) / (b[1] - a[1]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) fn(x, y);
    }
  }
  poly(pts, c) { this._scan(pts, (x, y) => this.set(x, y, c)); return this; }
  tintPoly(pts, c, a) { this._scan(pts, (x, y) => this.tintPx(x, y, c, a)); }
  _ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y < Math.ceil(cy + ry); y++) {
      const yc = y + 0.5 - cy; if (Math.abs(yc) > ry) continue;
      const hw = rx * Math.sqrt(1 - (yc * yc) / (ry * ry));
      for (let x = Math.round(cx - hw); x < Math.round(cx + hw); x++) fn(x, y);
    }
  }
  ellipse(cx, cy, rx, ry, c) { this._ell(cx, cy, rx, ry, (x, y) => this.set(x, y, c)); return this; }
  tintEllipse(cx, cy, rx, ry, c, a) { this._ell(cx, cy, rx, ry, (x, y) => this.tintPx(x, y, c, a)); }
  line([x0, y0], [x1, y1], c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.set(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  sprite(cells, x, y) { cells.forEach((row, j) => row.forEach((c, i) => c && this.set(x + i, y + j, c))); }
  // anchor a sprite by its bottom-centre; returns its box
  feet(cells, cx, by, shadow = true) {
    const w = cells[0].length, h = cells.length, x = Math.round(cx - w / 2), y = by - h + 1;
    if (shadow) this.tintEllipse(cx, by - 0.5, w * 0.42, 2, '#000000', 0.3);
    this.sprite(cells, x, y);
    return { x, y, w, h };
  }
  toCanvas() {
    const c = makeCanvas(this.w, this.h);
    const ctx = c.getContext('2d'), im = ctx.createImageData(this.w, this.h);
    this.d.forEach((h, i) => {
      if (!h) return;
      const [r, g, b] = rgbOf(h);
      im.data[i * 4] = r; im.data[i * 4 + 1] = g; im.data[i * 4 + 2] = b; im.data[i * 4 + 3] = 255;
    });
    ctx.putImageData(im, 0, 0);
    return c;
  }
}

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, w); c.height = Math.max(1, h);
  return c;
}

// ---------- shared little pieces (from the storyboard) ----------
export const sp = (fig, cols, flip = false) => pixelCells(fig, PAL.pixel, cols, { flip });
export const pel = (P, x, y) => { P.rect(x, y, 3, 2, '#4a2e1c'); P.set(x, y, '#7a5236'); P.set(x + 2, y + 1, '#2a180c'); };
export const spark = (P, x, y, c = '#ffe14d') => { P.rect(x, y - 2, 1, 5, c); P.rect(x - 2, y, 5, 1, c); };
export const HEART = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
export function pHeart(P, x, y, c = '#ff5d8f') {
  HEART.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === 'X') P.set(x + i, y + j, c); }));
  P.set(x + 1, y + 1, '#ffffff');
}
export { shade };
