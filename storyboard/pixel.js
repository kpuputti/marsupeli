// Marsupeli storyboard v2: pixel-art scenes drawn on a real low-res pixel grid.
// Scenes are 120 x 247 game pixels, shown at 3x (360 x 740 css px).

const GS = 3;
const _rgb = {};
const rgbOf = (h) => (_rgb[h] ||= hexToRgb(h));
const mixHex = (a, b, t) => { const A = rgbOf(a), B = rgbOf(b); return rgbToHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); };

class Pix {
  constructor(w, h, bg) { this.w = w; this.h = h; this.d = new Array(w * h).fill(bg); }
  set(x, y, c) { x = Math.floor(x); y = Math.floor(y); if (c && x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  tintPx(x, y, c, a) { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[y * this.w + x]) this.d[y * this.w + x] = mixHex(this.d[y * this.w + x], c, a); }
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
    for (;;) { this.set(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
  }
  sprite(cells, x, y) { cells.forEach((row, j) => row.forEach((c, i) => c && this.set(x + i, y + j, c))); }
  // anchor a sprite by its bottom-centre; returns its box
  feet(cells, cx, by, shadow = true) {
    const w = cells[0].length, h = cells.length, x = Math.round(cx - w / 2), y = by - h + 1;
    if (shadow) this.tintEllipse(cx, by - 0.5, w * 0.42, 2, '#000000', 0.3);
    this.sprite(cells, x, y);
    return { x, y, w, h };
  }
  toURL(cropTop = 0) {
    const H = this.h - cropTop;
    const c = document.createElement('canvas'); c.width = this.w; c.height = H;
    const ctx = c.getContext('2d'), im = ctx.createImageData(this.w, H);
    this.d.slice(cropTop * this.w).forEach((h, i) => { if (!h) return; const [r, g, b] = rgbOf(h); im.data[i * 4] = r; im.data[i * 4 + 1] = g; im.data[i * 4 + 2] = b; im.data[i * 4 + 3] = 255; });
    ctx.putImageData(im, 0, 0);
    return c.toDataURL();
  }
}

// text overlays in pixel font, positioned in game pixels
const ptxt = (x, y, t, { size = 14, fill = '#fff', anchor = 'start' } = {}) =>
  `<text x="${x * GS}" y="${y * GS}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" class="px-txt" stroke="#0b0a14" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${t}</text>`;
const pixScene = (P, ov = '', crop = 0) => `<img class="pix" src="${P.toURL(crop)}" alt=""><svg class="scene" viewBox="0 0 360 740"><g transform="translate(0 ${-crop * GS})">${ov}</g></svg>`;

const sp = (fig, cols, flip = false) => pixelCells(fig, PAL.pixel, cols, { flip });
const pel = (P, x, y) => { P.rect(x, y, 3, 2, '#4a2e1c'); P.set(x, y, '#7a5236'); P.set(x + 2, y + 1, '#2a180c'); };
const spark = (P, x, y, c = '#ffe14d') => { P.rect(x, y - 2, 1, 5, c); P.rect(x - 2, y, 5, 1, c); };
const pixPortrait = (name) => svgOf(headOf(renderPixel(pigSide(name), PAL.pixel, 30), [17, 0, 16, 18]));

function isoBox(P, iso, x, y, z, w, d, h, col) {
  const T = [iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)];
  const Lf = [iso(x, y + d, z), iso(x + w, y + d, z), iso(x + w, y + d, z + h), iso(x, y + d, z + h)];
  const Rf = [iso(x + w, y, z), iso(x + w, y + d, z), iso(x + w, y + d, z + h), iso(x + w, y, z + h)];
  P.poly(Lf, col); P.poly(Rf, shade(col, 0.74)); P.poly(T, shade(col, 1.18));
  const dark = shade(col, 0.42), lite = shade(col, 1.4);
  P.line(T[0], T[1], dark); P.line(T[3], T[0], dark);
  P.line(T[1], T[2], lite); P.line(T[2], T[3], lite);
  P.line(Lf[0], Lf[3], dark); P.line(Rf[0], Rf[3], dark);
  P.line(Lf[0], Lf[1], dark); P.line(Rf[0], Rf[1], dark);
  P.line(Lf[1], Lf[2], shade(col, 0.6));
}

// =====================================================================
// P1: 3/4 oblique top-down. Taco's hay heist; Tikva sniffs a papana.
// =====================================================================
function scenePixOblique() {
  const P = new Pix(120, 247, '#1b1630');
  let ov = '';
  // back wall
  P.rect(0, 64, 120, 3, '#8a74b3');
  P.rect(0, 67, 120, 34, '#5c4a7d');
  for (let x = 3; x < 120; x += 8) P.rect(x, 67, 3, 34, '#665392');
  P.rect(0, 99, 120, 4, '#3e3158');
  // window, picture, door
  P.rect(8, 71, 26, 20, '#e9e1f7'); P.rect(10, 73, 22, 16, '#7fc8f0'); P.rect(10, 83, 22, 6, '#a8dcf5'); P.rect(20, 73, 2, 16, '#e9e1f7'); P.rect(10, 80, 22, 1, '#e9e1f7');
  P.rect(13, 75, 6, 2, '#ffffff'); P.rect(12, 76, 9, 2, '#ffffff');
  P.rect(6, 91, 30, 2, '#c9bfe9');
  P.rect(44, 73, 16, 12, '#c9a15a'); P.rect(45, 74, 14, 10, '#9fd8f5'); P.poly([[45, 84], [51, 77], [56, 84]], '#4f9a3c'); P.poly([[51, 84], [56, 79], [59, 84]], '#6cbf4a'); P.rect(55, 75, 2, 2, '#ffe14d');
  P.rect(93, 69, 20, 34, '#3a2a22'); P.rect(95, 71, 16, 32, '#120e22'); P.rect(95, 71, 3, 32, '#2a2140');
  // floor planks
  for (let y = 103, i = 0; y < 247; y += 6, i++) {
    P.rect(0, y, 120, 6, i % 2 ? '#b07a49' : '#b9824f'); P.rect(0, y + 5, 120, 1, '#8f5d34');
    for (let x = (i * 23) % 37; x < 120; x += 37) P.rect(x, y, 1, 5, '#8f5d34');
  }
  P.rect(0, 64, 2, 183, '#3e3158'); P.rect(118, 64, 2, 183, '#3e3158');
  // light from the window on the floor
  P.tintPoly([[8, 103], [36, 103], [46, 130], [14, 130]], '#fff6c8', 0.18);
  // sofa against the back wall + Pulla asleep on it
  P.rect(38, 86, 44, 2, '#6cb58b'); P.rect(38, 88, 44, 12, '#2f6b4f');
  P.rect(38, 100, 44, 7, '#47956c'); P.rect(38, 100, 44, 1, '#6cb58b'); P.rect(59, 100, 1, 7, '#2f6b4f');
  P.rect(38, 107, 44, 6, '#2f6b4f'); P.rect(36, 92, 6, 21, '#26573f'); P.rect(78, 92, 6, 21, '#26573f'); P.rect(36, 92, 6, 1, '#47956c'); P.rect(78, 92, 6, 1, '#47956c');
  P.rect(40, 113, 2, 2, '#3a2a22'); P.rect(78, 113, 2, 2, '#3a2a22');
  P.tintRect(36, 115, 48, 2, '#000000', 0.25);
  P.feet(sp(pullaLying(), 20), 62, 104, false);
  ov += ptxt(76, 92, 'z', { size: 13, fill: '#c9bfff' }) + ptxt(80, 88, 'Z', { size: 17, fill: '#c9bfff' });
  // plant
  P.rect(102, 106, 12, 10, '#b4583a'); P.rect(101, 104, 14, 3, '#c96b4a'); P.rect(102, 114, 12, 2, '#8f4129');
  [[104, 92, 3, 12], [108, 88, 3, 16], [112, 94, 3, 10], [100, 97, 3, 7], [115, 99, 3, 5]].forEach(([x, y, w, h], i) => P.rect(x, y, w, h, i % 2 ? '#3e7d3a' : '#6cbf4a'));
  // hay bale (goal)
  P.rect(8, 107, 22, 5, '#f4dc8a'); P.rect(8, 112, 22, 9, '#d9b04f'); for (let x = 10; x < 30; x += 4) P.rect(x, 112, 1, 9, '#b89036'); P.rect(8, 115, 22, 1, '#a07c2c');
  P.tintRect(7, 121, 24, 2, '#000000', 0.25);
  spark(P, 6, 104); spark(P, 32, 108); spark(P, 20, 101);
  // rug, coffee table
  P.ellipse(60, 152, 46, 20, '#2f4f86'); P.ellipse(60, 152, 43, 18, '#4f78b8'); P.ellipse(60, 152, 34, 13, '#d9c27a'); P.ellipse(60, 152, 32, 12, '#4f78b8'); P.ellipse(60, 152, 12, 5, '#7fa4dd');
  P.rect(46, 136, 28, 7, '#c78755'); P.rect(46, 136, 28, 1, '#e0a273'); P.rect(46, 143, 28, 4, '#7a4a2a'); P.rect(47, 147, 2, 4, '#5b3519'); P.rect(71, 147, 2, 4, '#5b3519');
  P.tintRect(46, 151, 28, 2, '#000000', 0.25);
  P.ellipse(53, 139.5, 4, 2, '#f1ece2'); P.rect(52, 139, 3, 1, '#6cbf4a'); P.rect(64, 136, 3, 4, '#d9584a'); P.rect(64, 136, 3, 1, '#f1ece2');
  // cardboard box (hiding spot)
  P.poly([[8, 160], [12, 155], [30, 155], [26, 160]], '#e2bd8e');
  P.rect(8, 160, 20, 4, '#d3ab7e'); P.rect(8, 164, 20, 12, '#c49a6c'); P.rect(8, 168, 20, 1, '#a37a4f'); P.rect(26, 160, 4, 16, '#a8835a');
  P.tintRect(8, 176, 23, 2, '#000000', 0.25);
  ov += ptxt(10, 186, 'piilo', { size: 13, fill: '#e2bd8e' });
  // papana trail from the door, one papana distracting Tikva
  [[102, 116], [100, 126], [97, 138], [92, 172], [74, 186], [64, 190]].forEach(([x, y]) => pel(P, x, y));
  P.feet(sp(tikvaSide(), 29, true), 99, 175);
  ov += ptxt(100, 146, 'nuuh', { size: 12, fill: '#ffe14d', anchor: 'middle' }) + ptxt(104, 140, 'nuuh', { size: 12, fill: '#ffe14d', anchor: 'middle' });
  ov += ptxt(89, 158, '?', { size: 15, fill: '#ffffff' });
  // Taco
  P.feet(sp(pigSide('taco'), 20, true), 50, 192);
  ov += ptxt(62, 202, 'PLOP!', { size: 12, fill: '#e2bd8e' });
  ov += ptxt(19, 101, 'Heinät', { size: 12, fill: '#ffe14d', anchor: 'middle' });
  ov += ptxt(103, 128, 'Tikva', { size: 11, fill: '#c9bfff', anchor: 'middle' });
  return pixScene(P, ov) + hud('pixel', {
    kicker: 'TEHTÄVÄ 1', title: 'Heinävarkaus', obj: 'Hae heinät ikkunan alta. Tikva vahtii!',
    portrait: pixPortrait('taco'),
    meters: [{ label: 'PIILOSSA', kind: 'text', text: 'ei' }, { label: 'HÄLY', value: 0.3, color: '#ff9d3c', note: 'Tikva nuuskii!' }],
    action: 'PIILOUDU', papana: '∞', popcorn: true, joy: [-14, -12],
  });
}

// =====================================================================
// P2: isometric. Chico's kitchen raid; he bosses Pilli out of the way.
// =====================================================================
function scenePixIso() {
  const P = new Pix(120, 247, '#1b1630');
  let ov = '';
  const OX = 60, OY = 128, N = 7, WH = 46;
  const iso = (x, y, z = 0) => [OX + (x - y) * 8, OY + (x + y) * 4 - z];
  // floor tiles
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) P.poly([iso(i, j), iso(i + 1, j), iso(i + 1, j + 1), iso(i, j + 1)], (i + j) % 2 ? '#efe3c8' : '#d9c79f');
  P.line(iso(0, N), iso(N, N), '#8f7a55'); P.line(iso(N, 0), iso(N, N), '#8f7a55');
  // walls
  P.poly([iso(0, 0), iso(0, N), iso(0, N, WH), iso(0, 0, WH)], '#5f9682');
  P.poly([iso(0, 0), iso(N, 0), iso(N, 0, WH), iso(0, 0, WH)], '#7fb8a2');
  P.poly([iso(0, 0), iso(0, N), iso(0, N, 3), iso(0, 0, 3)], '#3f6b5b'); P.poly([iso(0, 0), iso(N, 0), iso(N, 0, 3), iso(0, 0, 3)], '#4f7f6c');
  P.line(iso(0, N, WH), iso(0, 0, WH), '#b8e0cf'); P.line(iso(0, 0, WH), iso(N, 0, WH), '#d4efe3'); P.line(iso(0, 0, 0), iso(0, 0, WH), '#4b7a68');
  // window and clock
  P.poly([iso(3.1, 0, 22), iso(5.5, 0, 22), iso(5.5, 0, 40), iso(3.1, 0, 40)], '#e9e1f7');
  P.poly([iso(3.3, 0, 24), iso(5.3, 0, 24), iso(5.3, 0, 38), iso(3.3, 0, 38)], '#7fc8f0');
  P.line(iso(4.3, 0, 24), iso(4.3, 0, 38), '#e9e1f7'); P.line(iso(3.3, 0, 31), iso(5.3, 0, 31), '#e9e1f7');
  const ck = iso(0, 3.5, 34); P.ellipse(ck[0], ck[1], 4, 5, '#f1ece2'); P.set(ck[0], ck[1] - 3, '#2a1d17'); P.set(ck[0], ck[1] - 2, '#2a1d17'); P.set(ck[0] + 1, ck[1], '#2a1d17');
  // backsplash
  for (let x = 1.6; x < 6.9; x += 0.7) for (let z = 15; z < 22; z += 3.5) P.poly([iso(x, 0, z), iso(x + 0.6, 0, z), iso(x + 0.6, 0, z + 3), iso(x, 0, z + 3)], '#f6efe0');
  // fridge, counter
  isoBox(P, iso, 0.1, 0.1, 0, 1.4, 1.4, 40, '#d6d0e6');
  P.line(iso(1.5, 1.2, 22), iso(1.5, 1.2, 32), '#8a8499');
  isoBox(P, iso, 1.6, 0.1, 0, 5.3, 1.3, 12, '#4f9a7a');
  isoBox(P, iso, 1.5, 0.05, 12, 5.45, 1.45, 2, '#efe9dc');
  [2.9, 4.2, 5.5].forEach((x) => P.line(iso(x, 1.4, 2), iso(x, 1.4, 10), '#2f6b55'));
  [2.6, 3.2, 3.9, 4.5, 5.2, 5.8].forEach((x, i) => { const k = iso(x, 1.4, 8); P.set(k[0], k[1], i % 2 ? '#e9c46a' : '#e9c46a'); });
  // cucumber on the counter
  const cu = iso(5.7, 0.7, 14); P.rect(cu[0] - 5, cu[1] - 3, 9, 3, '#3c7f2e'); P.rect(cu[0] - 4, cu[1] - 3, 7, 1, '#7fcf5f'); P.set(cu[0] + 4, cu[1] - 2, '#2a5a20');
  spark(P, cu[0] - 8, cu[1] - 8); spark(P, cu[0] + 6, cu[1] - 10);
  ov += ptxt(cu[0] + 2, cu[1] - 14, 'Kurkku!', { size: 11, fill: '#7fcf5f', anchor: 'middle' });
  // Pilli being bossed away
  const pi = iso(2.3, 1.9);
  const pb = P.feet(sp(pilliSitting(), 15, true), pi[0], pi[1]);
  [[-3, 6], [-3, 10], [-2, 14]].forEach(([dx, dy]) => P.rect(pb.x + pb.w + 1 + dx + 4, pb.y + dy, 4, 1, '#ffffff'));
  ov += ptxt(pi[0], pb.y - 2, '!', { size: 18, fill: '#ff5d5d', anchor: 'middle' });
  // dog bed + Taika
  isoBox(P, iso, 0.3, 4.3, 0, 2.4, 2.4, 3, '#b5473a');
  P.poly([iso(0.6, 4.6, 3), iso(2.4, 4.6, 3), iso(2.4, 6.4, 3), iso(0.6, 6.4, 3)], '#e27b62');
  const tb = iso(1.6, 5.6, 3);
  P.feet(sp(taikaSide(), 24), tb[0], tb[1] + 2, false);
  ov += ptxt(tb[0] + 10, tb[1] - 14, 'z', { size: 12, fill: '#c9bfff' }) + ptxt(tb[0] + 15, tb[1] - 19, 'Z', { size: 16, fill: '#c9bfff' });
  // table + dandelions
  [[3.25, 3.55], [5.15, 3.55], [3.25, 5.05], [5.15, 5.05]].forEach(([x, y]) => isoBox(P, iso, x, y, 0, 0.22, 0.22, 10, '#7a4a2a'));
  isoBox(P, iso, 3.2, 3.5, 10, 2.2, 1.8, 2, '#a8693d');
  const pl = iso(4.2, 4.3, 12); P.ellipse(pl[0], pl[1], 5, 2.5, '#f1ece2'); P.rect(pl[0] - 3, pl[1] - 2, 2, 2, '#ffd23f'); P.rect(pl[0], pl[1] - 3, 2, 2, '#ffd23f'); P.rect(pl[0] + 2, pl[1] - 1, 2, 2, '#f5b301'); P.rect(pl[0] - 1, pl[1], 3, 1, '#4f9a3c');
  // Chico, staring at Pilli
  const ch = iso(6.2, 3.4);
  const cb = P.feet(sp(pigSide('chico'), 19, true), ch[0], ch[1]);
  const eye = [cb.x + 3, cb.y + 5];
  for (let t = 0.12; t < 0.9; t += 0.11) { const x = eye[0] + (pi[0] + 3 - eye[0]) * t, y = eye[1] + (pb.y + 6 - eye[1]) * t; P.rect(Math.round(x), Math.round(y), 2, 1, '#ff5d5d'); }
  ov += ptxt(ch[0] + 4, cb.y - 3, 'POMOTA!', { size: 12, fill: '#ff5d5d', anchor: 'middle' });
  // snacks to pick up
  const pa = iso(6.4, 6.1); P.rect(pa[0] - 2, pa[1] - 4, 5, 4, '#d9584a'); P.rect(pa[0] - 1, pa[1] - 4, 1, 1, '#ff9a8a'); P.rect(pa[0], pa[1] - 6, 1, 2, '#4f9a3c'); spark(P, pa[0] + 5, pa[1] - 7);
  const lf = iso(2.8, 6.6); P.poly([[lf[0] - 4, lf[1]], [lf[0], lf[1] - 4], [lf[0] + 5, lf[1] - 2], [lf[0] + 1, lf[1] + 1]], '#6cbf4a'); P.line([lf[0] - 3, lf[1]], [lf[0] + 4, lf[1] - 2], '#3e7d3a');
  ov += ptxt(tb[0] - 4, tb[1] + 18, 'Taika', { size: 11, fill: '#c9bfff', anchor: 'middle' });
  return pixScene(P, ov) + hud('pixel', {
    kicker: 'TEHTÄVÄ 3', title: 'Kurkkuryöstö', obj: 'Nappaa kurkku tiskipöydältä. Älä herätä Taikaa!',
    portrait: pixPortrait('chico'),
    meters: [{ label: 'MAHA', value: 0.66, color: '#ff9d3c', note: 'Älä ahmi!' }],
    action: 'POMOTA', papana: '×4', popcorn: true, joy: [12, -16],
  });
}

// =====================================================================
// P3: floor level ("marsun silmin"). Toto under the sofa, Taika sniffs in.
// =====================================================================
function scenePixFloor() {
  const P = new Pix(120, 269, '#2a2140'), CROP = 22;
  let ov = '';
  // the room beyond the sofa (right)
  P.rect(92, 0, 28, 178, '#5c4a7d'); for (let x = 95; x < 120; x += 8) P.rect(x, 0, 3, 178, '#665392'); P.rect(92, 172, 28, 6, '#3e3158');
  // giant sofa: cushions, frame, fringe
  P.rect(0, 30, 96, 10, '#6cb58b'); P.rect(0, 40, 96, 26, '#47956c'); P.rect(31, 40, 2, 26, '#2f6b4f'); P.rect(64, 40, 2, 26, '#2f6b4f');
  P.rect(0, 40, 96, 2, '#7fc49a');
  P.rect(0, 66, 96, 28, '#2f6b4f'); P.rect(0, 66, 96, 2, '#47956c');
  P.rect(88, 30, 10, 64, '#26573f'); P.rect(96, 32, 2, 60, '#1f4a36');
  for (let x = 0; x < 96; x += 3) { P.rect(x, 94, 2, 3, '#1f4a36'); if (x % 9 === 0) P.rect(x, 97, 2, 2, '#e9c46a'); }
  // under the sofa
  for (let y = 97; y < 186; y++) P.rect(0, y, 92, 1, mixHex('#140f22', '#2a2140', (y - 97) / 89));
  // legs
  [[6, 14], [78, 86]].forEach(([a, b]) => { P.rect(a, 97, b - a, 83, '#8f5d34'); P.rect(a, 97, 2, 83, '#b07a49'); P.rect(a + 1, 180, b - a - 2, 6, '#7a4a2a'); });
  // floor planks with low-angle perspective
  let y = 186;
  [3, 4, 5, 7, 9, 11, 13, 15, 18, 20].forEach((h, i) => {
    P.rect(0, y, 120, h, i % 2 ? '#b07a49' : '#b9824f'); P.rect(0, y + h - 1, 120, 1, '#8f5d34');
    for (let x = (i * 29) % 47 + 5; x < 120; x += 40 + i * 6) P.rect(x, y, 1, h - 1, '#8f5d34');
    y += h;
  });
  for (let r = 0; r < 12; r++) P.tintRect(0, 186 + r, 94 - r * 0, 1, '#000000', 0.5 - r * 0.04);
  // light from the room on the floor
  P.tintPoly([[96, 186], [120, 186], [120, 200], [84, 200]], '#fff6c8', 0.18);
  // dust bunnies, coin, lego, sock
  P.ellipse(22, 181, 7, 5, '#6d6684'); P.ellipse(22, 180, 6, 4, '#8d86a3'); [[18, 178], [24, 177], [27, 181], [17, 182]].forEach(([a, b]) => P.set(a, b, '#b3adc7'));
  P.ellipse(30, 185, 4, 1.6, '#c99a1a'); P.rect(28, 184, 4, 1, '#ffd23f'); P.set(29, 184, '#fff5b0'); spark(P, 33, 179);
  P.rect(55, 179, 10, 7, '#d9584a'); P.rect(56, 177, 2, 2, '#d9584a'); P.rect(61, 177, 2, 2, '#d9584a'); P.rect(55, 179, 10, 1, '#ff8a7a'); P.rect(55, 185, 10, 1, '#9e3328');
  P.rect(72, 178, 4, 5, '#f1ece2'); P.rect(72, 179, 4, 1, '#d9584a'); P.rect(69, 183, 7, 3, '#f1ece2'); P.rect(69, 183, 2, 3, '#d9584a');
  // papana trail behind Toto
  [[4, 186], [10, 187]].forEach(([a, b]) => pel(P, a, b));
  // Toto
  const tb = P.feet(sp(pigSide('toto'), 24), 40, 186);
  // VINGU! sound waves toward Taika
  [8, 13, 18].forEach((r) => { for (let a = -0.6; a <= 0.6; a += 0.08) P.set(tb.x + tb.w + Math.cos(a) * r - 2, tb.y + 8 + Math.sin(a) * r, '#ffe14d'); });
  // Taika's giant snout poking in from the right
  P.ellipse(116, 172, 18, 13, '#e3cf9f'); P.ellipse(116, 171, 17, 12, '#f7f0e2'); P.ellipse(112, 181, 12, 4, '#efe3c8');
  P.ellipse(101, 168, 5, 4, '#2b2b33'); P.set(99, 166, '#8d8a99'); P.set(100, 166, '#8d8a99');
  P.line([100, 176], [110, 178], '#8d7a6a'); [[106, 172], [109, 174], [108, 170]].forEach(([a, b]) => P.set(a, b, '#c9b48a'));
  P.ellipse(119, 160, 5, 11, '#e8cf9a'); P.rect(112, 161, 2, 2, '#2b2b33'); P.set(112, 161, '#8d8a99');
  P.ellipse(112, 185, 9, 3, '#f7f0e2'); P.rect(106, 186, 1, 1, '#e3cf9f'); P.rect(110, 186, 1, 1, '#e3cf9f');
  ov += ptxt(76, 160, 'VIIIK!', { size: 15, fill: '#ffe14d', anchor: 'middle' });
  ov += ptxt(104, 156, 'nuuh', { size: 11, fill: '#ffffff', anchor: 'middle' });
  ov += ptxt(106, 194, 'Taika', { size: 11, fill: '#c9bfff', anchor: 'middle' });
  ov += ptxt(20, 170, '?', { size: 14, fill: '#8d86a3', anchor: 'middle' });
  return pixScene(P, ov, CROP) + hud('pixel', {
    kicker: 'TEHTÄVÄ 2', title: 'Sohvan alla', obj: 'Etsi kolikko ja sukka pölypallojen seasta.',
    progress: '<span class="it">?</span><span class="it got">🧦</span>',
    portrait: pixPortrait('toto'),
    meters: [{ label: 'MELU', value: 0.85, color: '#ff9d3c', note: 'Taika heräsi!' }],
    action: 'VINGU!', papana: '×2', popcorn: true, joy: [18, 0],
  });
}
