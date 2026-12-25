// Puipulat storyboard: shared art engine.
// Every character is described once as simple primitives (ellipses + polygons):
//   sil     = body silhouette (union)
//   base    = base coat colour key
//   patches = coat patches, painted in order, clipped to the silhouette
//   under   = pieces drawn behind the body (feet, tails)
//   feats   = pieces drawn on top (ears, eyes, nose, lines)
// Four renderers turn the same description into pixel art, flat vector,
// paper cut-out and low-poly, so markings stay consistent across styles.

const rng = (seed) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
let _uid = 0;
const nid = (p) => `${p}${++_uid}`;

const hexToRgb = (h) => { h = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const rgbToHex = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
function shade(hex, f) {
  const [r, g, b] = hexToRgb(hex);
  if (f >= 1) { const t = f - 1; return rgbToHex(r + (255 - r) * t, g + (255 - g) * t, b + (255 - b) * t); }
  return rgbToHex(r * f, g * f, b * f);
}

// ---------- primitives ----------
const E = (c, x, y, rx, ry, r = 0, o = {}) => ({ t: 'e', c, x, y, rx, ry, r, ...o });
const P = (c, pts, o = {}) => ({ t: 'p', c, pts, ...o });
const L = (c, d, w = 2, o = {}) => ({ t: 'l', c, d, w, ...o });

function inPrim(p, x, y) {
  if (p.t === 'e') {
    const a = (p.r * Math.PI) / 180, dx = x - p.x, dy = y - p.y;
    const u = dx * Math.cos(a) + dy * Math.sin(a), v = -dx * Math.sin(a) + dy * Math.cos(a);
    return (u * u) / (p.rx * p.rx) + (v * v) / (p.ry * p.ry) <= 1;
  }
  if (p.t === 'p') {
    let ins = false; const q = p.pts;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const [xi, yi] = q[i], [xj, yj] = q[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
    }
    return ins;
  }
  return false;
}
const coatAt = (fig, x, y) => { let c = fig.base; for (const p of fig.patches) if (inPrim(p, x, y)) c = p.c; return c; };
function colorAt(fig, x, y) {
  let c = null;
  for (const p of fig.under) if (p.t !== 'l' && !p.vectorOnly && inPrim(p, x, y)) c = p.c;
  for (const p of fig.sil) if (inPrim(p, x, y)) { c = coatAt(fig, x, y); break; }
  for (const p of fig.feats) if (p.t !== 'l' && !p.vectorOnly && inPrim(p, x, y)) c = p.c;
  return c;
}
const col = (pal, k) => pal[k] || k;

function primSvg(p, attrs = '') {
  if (p.t === 'e') return `<ellipse cx="${p.x}" cy="${p.y}" rx="${p.rx}" ry="${p.ry}"${p.r ? ` transform="rotate(${p.r} ${p.x} ${p.y})"` : ''} ${attrs}/>`;
  if (p.t === 'p') return `<polygon points="${p.pts.map((q) => q.join(',')).join(' ')}" ${attrs}/>`;
  if (p.t === 'l') return `<path d="${p.d}" ${attrs}/>`;
  return '';
}

// Wrap renderer output as a standalone <svg>.
function svgOf(r, { w, h, cls = '', style = '' } = {}) {
  const [x, y, vw, vh] = r.vb;
  return `<svg class="${cls}" style="${style}" viewBox="${x} ${y} ${vw} ${vh}" ${w ? `width="${w}"` : ''} ${h ? `height="${h}"` : ''} overflow="visible">${r.inner}</svg>`;
}

// ---------- PIXEL ----------
// Pixel sprite as a 2D array of colours (null = transparent), outline included.
function pixelCells(fig, pal, cols, { outline = '#2a1d17', flip = false } = {}) {
  const cell = fig.w / cols, rows = Math.ceil(fig.h / cell);
  const grid = [];
  for (let j = 0; j < rows; j++) { grid[j] = []; for (let i = 0; i < cols; i++) grid[j][i] = colorAt(fig, (i + 0.5) * cell, (j + 0.5) * cell); }
  // eye highlight: top-right cell of each eye blob
  const eyeCells = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if (grid[j][i] === 'e' && fig.eyeHl !== false) eyeCells.push([i, j]);
  const seen = new Set();
  for (const [i, j] of eyeCells) {
    const key = `${i},${j}`; if (seen.has(key)) continue;
    // flood the blob
    const blob = [], st = [[i, j]]; seen.add(key);
    while (st.length) { const [a, b] = st.pop(); blob.push([a, b]); for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k2 = `${a + da},${b + db}`; if (!seen.has(k2) && grid[b + db]?.[a + da] === 'e') { seen.add(k2); st.push([a + da, b + db]); } } }
    if (blob.length >= 3) { const top = Math.min(...blob.map((q) => q[1])); const tr = blob.filter((q) => q[1] === top).sort((a, b) => b[0] - a[0])[0]; grid[tr[1]][tr[0]] = 'hl'; }
  }
  const filled = (i, j) => j >= 0 && j < rows && i >= 0 && i < cols && grid[j][i] != null;
  const cells = [];
  for (let j = -1; j <= rows; j++) {
    const row = [];
    for (let i = -1; i <= cols; i++) {
      let c = null;
      if (filled(i, j)) {
        const k = grid[j][i]; c = col(pal, k);
        if (!['e', 'hl', 'n'].includes(k)) {
          if (!filled(i, j - 1)) c = shade(c, 1.14);
          else if (!filled(i, j + 1) || !filled(i, j + 2)) c = shade(c, 0.8);
        }
      } else if (filled(i - 1, j) || filled(i + 1, j) || filled(i, j - 1) || filled(i, j + 1)) c = outline;
      row.push(c);
    }
    cells.push(flip ? row.reverse() : row);
  }
  return cells;
}
function renderPixel(fig, pal, cols, opts = {}) {
  const cells = pixelCells(fig, pal, cols, opts);
  const rows = cells.length - 2;
  let s = '';
  cells.forEach((r, j) => {
    let i = 0;
    while (i < r.length) { const c = r[i]; let k = i; while (k + 1 < r.length && r[k + 1] === c) k++; if (c) s += `<rect x="${i}" y="${j}" width="${k - i + 1}" height="1" fill="${c}"/>`; i = k + 1; }
  });
  return { inner: `<g shape-rendering="crispEdges">${s}</g>`, vb: [0, 0, cols + 2, rows + 2] };
}

// ---------- FLAT VECTOR ----------
function renderVector(fig, pal, { outline = '#3b2a20', sw = 4, eyeScale = 1.45, flip = false } = {}) {
  const clip = nid('vc'), mask = nid('vm');
  const sil = fig.sil.map((p) => primSvg(p)).join('');
  let s = `<defs><clipPath id="${clip}">${sil}</clipPath>
    <mask id="${mask}"><rect x="-50" y="-50" width="${fig.w + 100}" height="${fig.h + 100}" fill="#fff"/><g transform="translate(-3 -9)" fill="#000">${sil}</g></mask></defs>`;
  const piece = (p) => {
    if (p.t === 'l') return primSvg(p, `fill="none" stroke="${p.c === 'out' ? outline : col(pal, p.c)}" stroke-width="${p.w}" stroke-linecap="round"`);
    if (p.c === 'e') {
      const e = { ...p, rx: p.rx * eyeScale, ry: p.ry * eyeScale };
      return primSvg(e, `fill="#1d1613"`) +
        `<circle cx="${p.x + e.rx * 0.35}" cy="${p.y - e.ry * 0.4}" r="${e.rx * 0.38}" fill="#fff"/>` +
        `<circle cx="${p.x - e.rx * 0.3}" cy="${p.y + e.ry * 0.35}" r="${e.rx * 0.16}" fill="#fff"/>`;
    }
    if (p.c === 'blush') return primSvg(p, `fill="#ff8fa3" opacity=".55"`);
    if (p.noOutline) return primSvg(p, `fill="${col(pal, p.c)}"`);
    return primSvg(p, `fill="${col(pal, p.c)}" stroke="${outline}" stroke-width="${sw}" stroke-linejoin="round"`);
  };
  s += fig.under.map(piece).join('');
  s += `<g fill="${outline}" stroke="${outline}" stroke-width="${sw * 2}" stroke-linejoin="round">${sil}</g>`;
  s += `<g clip-path="url(#${clip})"><rect x="-10" y="-10" width="${fig.w + 20}" height="${fig.h + 20}" fill="${col(pal, fig.base)}"/>`;
  s += fig.patches.map((p) => primSvg(p, `fill="${col(pal, p.c)}"`)).join('');
  s += `<rect x="-10" y="-10" width="${fig.w + 20}" height="${fig.h + 20}" fill="#2b1a10" opacity=".14" mask="url(#${mask})"/></g>`;
  s += fig.feats.map(piece).join('');
  const g = flip ? `<g transform="translate(${fig.w} 0) scale(-1 1)">${s}</g>` : s;
  return { inner: g, vb: [-sw, -sw, fig.w + sw * 2, fig.h + sw * 2] };
}

// ---------- PAPER CUT-OUT ----------
function wobblePath(p, R) {
  if (p.t === 'e') {
    const n = Math.max(14, Math.round((p.rx + p.ry) / 3.2)), a0 = R() * 6.28, rot = (p.r * Math.PI) / 180;
    const pts = [];
    for (let k = 0; k < n; k++) {
      const a = a0 + (k / n) * Math.PI * 2, f = 1 + (R() - 0.5) * 0.07;
      const lx = p.rx * Math.cos(a) * f, ly = p.ry * Math.sin(a) * f;
      pts.push([p.x + lx * Math.cos(rot) - ly * Math.sin(rot), p.y + lx * Math.sin(rot) + ly * Math.cos(rot)]);
    }
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let d = `M${mid(pts[n - 1], pts[0]).map((v) => v.toFixed(1)).join(' ')}`;
    for (let k = 0; k < n; k++) { const m = mid(pts[k], pts[(k + 1) % n]); d += `Q${pts[k][0].toFixed(1)} ${pts[k][1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`; }
    return d + 'Z';
  }
  if (p.t === 'p') {
    const q = p.pts; let d = '';
    q.forEach((a, i) => {
      const b = q[(i + 1) % q.length];
      const ax = a[0] + (R() - 0.5) * 1.6, ay = a[1] + (R() - 0.5) * 1.6;
      d += (i ? 'L' : 'M') + `${ax.toFixed(1)} ${ay.toFixed(1)}`;
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), segs = Math.max(1, Math.round(len / 16));
      for (let k = 1; k < segs; k++) {
        const t = k / segs, nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len, j = (R() - 0.5) * 1.8;
        d += `L${(a[0] + (b[0] - a[0]) * t + nx * j).toFixed(1)} ${(a[1] + (b[1] - a[1]) * t + ny * j).toFixed(1)}`;
      }
    });
    return d + 'Z';
  }
  return p.d;
}
function renderPaper(fig, pal, { seed = 7, flip = false, ink = '#3a2a22' } = {}) {
  const R = rng(seed), clip = nid('pc');
  const silD = fig.sil.map((p) => wobblePath(p, R)).join(' ');
  const piece = (p, filt = 'url(#paper-lift-s)') => {
    if (p.t === 'l') return `<path d="${p.d}" fill="none" stroke="${p.c === 'out' ? ink : col(pal, p.c)}" stroke-width="${p.w * 0.8}" stroke-linecap="round"/>`;
    if (p.c === 'blush') return `<path d="${wobblePath(p, R)}" fill="#ff9aa8" opacity=".6"/>`;
    if (p.c === 'e') return `<path d="${wobblePath({ ...p, rx: p.rx * 1.15, ry: p.ry * 1.15 }, R)}" fill="#1d1613" filter="${filt}"/><circle cx="${p.x + p.rx * 0.35}" cy="${p.y - p.ry * 0.4}" r="${p.rx * 0.4}" fill="#fff"/>`;
    return `<path d="${wobblePath(p, R)}" fill="${col(pal, p.c)}" filter="${filt}"/>`;
  };
  let s = `<defs><clipPath id="${clip}"><path d="${silD}"/></clipPath></defs>`;
  s += fig.under.map((p) => piece(p, 'url(#paper-lift)')).join('');
  s += `<path d="${silD}" fill="${col(pal, fig.base)}" filter="url(#paper-lift)"/>`;
  s += `<g clip-path="url(#${clip})">${fig.patches.map((p) => piece(p)).join('')}</g>`;
  s += fig.feats.map((p) => piece(p)).join('');
  const g = `<g filter="url(#paper-tex)">${s}</g>`;
  return { inner: flip ? `<g transform="translate(${fig.w} 0) scale(-1 1)">${g}</g>` : g, vb: [-4, -4, fig.w + 10, fig.h + 10] };
}

// ---------- LOW-POLY ----------
const LIGHT = (() => { const v = [-0.5, -0.75, 0.6]; const m = Math.hypot(...v); return v.map((x) => x / m); })();
function meshPrim(p, colorFn, R, out) {
  let bpts, cx, cy;
  if (p.t === 'e') {
    const n = Math.max(7, Math.min(18, Math.round((p.rx + p.ry) / 6))), rot = (p.r * Math.PI) / 180, a0 = R() * 6.28;
    cx = p.x; cy = p.y; bpts = [];
    for (let k = 0; k < n; k++) {
      const a = a0 + ((k + (R() - 0.5) * 0.4) / n) * Math.PI * 2;
      const lx = p.rx * Math.cos(a), ly = p.ry * Math.sin(a);
      bpts.push([p.x + lx * Math.cos(rot) - ly * Math.sin(rot), p.y + lx * Math.sin(rot) + ly * Math.cos(rot)]);
    }
  } else {
    bpts = [];
    p.pts.forEach((a, i) => {
      const b = p.pts[(i + 1) % p.pts.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]), segs = Math.max(1, Math.round(len / 22));
      for (let k = 0; k < segs; k++) bpts.push([a[0] + ((b[0] - a[0]) * k) / segs, a[1] + ((b[1] - a[1]) * k) / segs]);
    });
    cx = bpts.reduce((s, q) => s + q[0], 0) / bpts.length; cy = bpts.reduce((s, q) => s + q[1], 0) / bpts.length;
  }
  const size = Math.max(...bpts.map((q) => Math.hypot(q[0] - cx, q[1] - cy)));
  const rings = size < 16 ? [1] : size < 34 ? [0.55, 1] : [0.4, 0.72, 1];
  const V = rings.map((t) => bpts.map((b) => {
    const j = t < 1 ? (R() - 0.5) * size * 0.12 : 0;
    return [cx + (b[0] - cx) * t + j, cy + (b[1] - cy) * t + j * 0.7, t];
  }));
  const C = [cx, cy, 0];
  const tris = [];
  const n = bpts.length;
  for (let j = 0; j < n; j++) tris.push([C, V[0][j], V[0][(j + 1) % n]]);
  for (let k = 0; k < rings.length - 1; k++) for (let j = 0; j < n; j++) {
    const a = V[k][j], b = V[k][(j + 1) % n], c = V[k + 1][j], d = V[k + 1][(j + 1) % n];
    if (R() < 0.5) { tris.push([a, c, d], [a, d, b]); } else { tris.push([a, c, b], [b, c, d]); }
  }
  for (const t of tris) {
    const gx = (t[0][0] + t[1][0] + t[2][0]) / 3, gy = (t[0][1] + t[1][1] + t[2][1]) / 3, tt = Math.min(0.97, ((t[0][2] + t[1][2] + t[2][2]) / 3) * 1.05);
    const dx = gx - cx, dy = gy - cy, dm = Math.hypot(dx, dy) || 1;
    const nz = Math.sqrt(1 - tt * tt), nrm = [(dx / dm) * tt, (dy / dm) * tt, nz];
    const lam = Math.max(0.5, Math.min(1.28, 0.68 + 0.58 * (nrm[0] * LIGHT[0] + nrm[1] * LIGHT[1] + nrm[2] * LIGHT[2]) + (R() - 0.5) * 0.06));
    const c = shade(colorFn(gx, gy), lam);
    out.push(`<polygon points="${t.map((q) => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ')}" fill="${c}" stroke="${c}" stroke-width=".6" stroke-linejoin="round"/>`);
  }
}
function renderLowpoly(fig, pal, { seed = 3, flip = false } = {}) {
  const R = rng(seed), out = [];
  const fixed = (k) => () => col(pal, k);
  for (const p of fig.under) if (p.t !== 'l' && !p.vectorOnly) meshPrim(p, fixed(p.c), R, out);
  for (const p of fig.sil) meshPrim(p, (x, y) => col(pal, coatAt(fig, x, y)), R, out);
  for (const p of fig.feats) {
    if (p.vectorOnly) continue;
    if (p.t === 'l') { out.push(`<path d="${p.d}" fill="none" stroke="#1d1613" stroke-width="${p.w}" stroke-linecap="round"/>`); continue; }
    if (p.c === 'e') {
      const r = Math.max(p.rx, p.ry) * 1.1;
      out.push(`<polygon points="${[0, 1, 2, 3, 4, 5].map((k) => { const a = (k / 6) * 6.28 + 0.3; return `${(p.x + Math.cos(a) * p.rx * 1.15).toFixed(1)},${(p.y + Math.sin(a) * p.ry * 1.15).toFixed(1)}`; }).join(' ')}" fill="#17131a"/>`);
      out.push(`<polygon points="${p.x + r * 0.1},${p.y - r * 0.6} ${p.x + r * 0.6},${p.y - r * 0.4} ${p.x + r * 0.25},${p.y - r * 0.05}" fill="#fff"/>`);
      continue;
    }
    meshPrim(p, fixed(p.c), R, out);
  }
  const g = out.join('');
  return { inner: flip ? `<g transform="translate(${fig.w} 0) scale(-1 1)">${g}</g>` : g, vb: [-2, -2, fig.w + 4, fig.h + 4] };
}

// ---------- FIGURES ----------
// Side view: 210 x 140, nose to the right. Markings traced from the reference photo.
function pigSide(name, { kawaii = false, hat = name === 'toto' ? 'fedora' : null } = {}) {
  const sil = [E(0, 92, 80, 84, 52), E(0, 152, 74, 48, 46)];
  if (name === 'chico') sil.push(E(0, 58, 33, 17, 11, -12), E(0, 96, 28, 15, 10, 6), E(0, 30, 50, 13, 10, -35), E(0, 124, 30, 12, 9, 12)); // rough rosette coat
  const under = [E('f', 58, 128, 12, 6.5), E('f', 150, 122, 12, 6.5)];
  const ear = { toto: 'g2', taco: 'k2', chico: 'p' }[name];
  const feats = [
    E(ear, 138, 35, 15, 10, -28),
    E('e', 170, 66, kawaii ? 6.5 : 6, kawaii ? 7.5 : 7),
    E('n', 198, 85, 4.5, 3.5),
    L('out', 'M191 94 q4 5 9 2', 2.2),
    E('blush', 176, 86, 9, 5.5, 0, { vectorOnly: true }),
  ];
  if (hat && HATS[hat]) feats.splice(1, 0, ...HATS[hat].prims());
  let base, patches;
  if (name === 'toto') {
    base = 'w';
    patches = [E('g', 165, 72, 52, 58), E('g', 16, 66, 58, 66, 10), E('g', 60, 34, 22, 14, -10)];
  } else if (name === 'taco') {
    base = 'w';
    patches = [P('k', [[104, -5], [215, -5], [215, 150], [84, 150]]), E('w', 197, 86, 15, 21), P('w', [[178, 27], [189, 25], [205, 74], [193, 86]])];
  } else {
    base = 'k';
    patches = [
      P('w', [[106, -5], [128, -5], [124, 150], [100, 150]]),
      E('g', 150, 92, 20, 17, -10),
      E('w', 197, 86, 15, 21), P('w', [[178, 27], [189, 25], [205, 74], [193, 86]]),
      E('g', 32, 58, 40, 33, -20),
      E('w', 76, 128, 30, 12),
      E('w', 64, 38, 13, 8, -10),
    ];
  }
  const fig = { w: 210, h: 140, sil, base, patches, under, feats };
  return hat && HATS[hat] ? shiftFig(fig, 16) : fig;
}
// Move a figure down by dy (to make room above it, e.g. for a hat).
function shiftFig(fig, dy) {
  const mv = (p) => p.t === 'e' ? { ...p, y: p.y + dy } : p.t === 'p' ? { ...p, pts: p.pts.map(([x, y]) => [x, y + dy]) } : { ...p, d: p.d.replace(/^M(\S+) (\S+)/, (_, x, y) => `M${x} ${+y + dy}`) };
  return { ...fig, h: fig.h + dy, sil: fig.sil.map(mv), patches: fig.patches.map(mv), under: fig.under.map(mv), feats: fig.feats.map(mv) };
}

// Top-down: 210 x 140, nose to the right (rotate as needed).
function pigTop(name) {
  const sil = [E(0, 90, 70, 80, 54), E(0, 160, 70, 40, 42)];
  const ear = { toto: 'g2', taco: 'k2', chico: 'p' }[name];
  const feats = [E(ear, 146, 33, 12, 8, -30), E(ear, 146, 107, 12, 8, 30), E('e', 177, 47, 5, 5.5), E('e', 177, 93, 5, 5.5), E('n', 199, 70, 4.5, 5)];
  let base = 'w', patches = [];
  if (name === 'toto') patches = [E('g', 168, 70, 48, 58), E('g', 20, 52, 60, 52), E('g', 70, 110, 18, 12)];
  if (name === 'taco') patches = [P('k', [[96, -5], [215, -5], [215, 150], [96, 150]]), P('w', [[140, 64], [205, 52], [205, 88], [140, 76]])];
  if (name === 'chico') { base = 'k'; patches = [P('w', [[108, -5], [128, -5], [128, 150], [108, 150]]), P('w', [[140, 64], [205, 52], [205, 88], [140, 76]]), E('g', 160, 100, 22, 18), E('g', 40, 22, 36, 24), E('w', 70, 90, 14, 10)]; }
  return { w: 210, h: 140, sil, base, patches, under: [], feats };
}

// Tikva: brown Finnish Lapphund, lying, top-down, nose right.
function tikvaTop() {
  return {
    w: 210, h: 130,
    sil: [E(0, 95, 65, 64, 36), E(0, 157, 65, 26, 24), E(0, 184, 65, 14, 10), E(0, 32, 44, 24, 20, -20)],
    base: 'db', patches: [E('db3', 92, 65, 46, 20), E('tan', 182, 65, 15, 12), E('db2', 32, 44, 24, 20, -20)],
    under: [E('tan', 185, 42, 15, 6), E('tan', 185, 88, 15, 6)],
    feats: [P('db3', [[148, 46], [157, 26], [170, 44]]), P('db3', [[148, 84], [157, 104], [170, 86]]), E('e', 171, 55, 2.6, 2.6), E('e', 171, 75, 2.6, 2.6), E('e', 197, 65, 4, 4)],
    eyeHl: false,
  };
}
// Tikva standing, side view, facing right.
function tikvaSide() {
  return {
    w: 240, h: 172,
    sil: [
      P(0, [[56, 96], [76, 96], [80, 168], [64, 168]]), P(0, [[84, 104], [100, 104], [100, 168], [86, 168]]),
      P(0, [[154, 100], [170, 100], [170, 168], [155, 168]]), P(0, [[176, 104], [190, 104], [189, 168], [176, 168]]),
      E(0, 108, 82, 72, 36), E(0, 168, 86, 30, 34), E(0, 62, 44, 34, 20, -25), E(0, 192, 52, 27, 25),
      P(0, [[205, 44], [234, 56], [231, 68], [205, 68]]),
    ],
    base: 'db',
    patches: [E('db3', 105, 66, 60, 18), P('tan', [[0, 142], [240, 142], [240, 180], [0, 180]]), E('tan', 214, 60, 19, 12), E('tan', 172, 102, 22, 24), E('db2', 62, 44, 34, 20, -25), E('tan', 199, 41, 3.5, 2.5)],
    under: [],
    feats: [P('db3', [[174, 38], [181, 8], [196, 31]]), P('db3', [[192, 29], [206, 6], [212, 36]]), E('e', 204, 47, 4, 4.5), E('e', 232, 61, 5, 4.5), L('out', 'M214 70 q8 4 16 0', 2)],
  };
}
// Taika: white golden retriever, sleeping, side view, facing right.
function taikaSide() {
  return {
    w: 252, h: 140,
    sil: [E(0, 58, 90, 42, 40), E(0, 120, 92, 86, 40), E(0, 196, 62, 34, 31), E(0, 228, 78, 21, 15, 10), E(0, 212, 126, 28, 8), E(0, 92, 58, 22, 10, -8), E(0, 140, 54, 20, 9, 6)],
    base: 'cr', patches: [E('cr3', 120, 66, 70, 12), E('cr3', 54, 64, 25, 10)],
    under: [E('cr2', 20, 112, 32, 11, 14)],
    feats: [E('cr2', 186, 80, 15, 27, 14), L('out', 'M201 58 q6 5 12 0', 2.6), E('e', 246, 74, 5.5, 4.5), L('out', 'M46 96 q22 24 56 12', 2.4), E('blush', 214, 74, 7, 4, 0, { vectorOnly: true })],
  };
}
// Pulla: orange fluffy cat, lying, side view, facing right.
function pullaLying({ open = false } = {}) {
  const eyes = open
    ? [E('ce', 156, 56, 4.5, 5), E('ce', 178, 56, 4.5, 5), E('k', 156, 56, 1.6, 4.4, 0, { noOutline: true }), E('k', 178, 56, 1.6, 4.4, 0, { noOutline: true })]
    : [L('out', 'M150 56 q6 4 12 0', 2.4), L('out', 'M172 56 q6 4 12 0', 2.4)];
  return {
    w: 214, h: 122,
    sil: [E(0, 95, 76, 76, 36), E(0, 40, 62, 15, 12), E(0, 62, 45, 15, 10), E(0, 166, 60, 30, 27), E(0, 168, 76, 27, 16), E(0, 192, 100, 18, 8)],
    base: 'o',
    patches: [P('o2', [[68, 40], [77, 37], [84, 62], [75, 64]]), P('o2', [[94, 38], [103, 38], [106, 60], [97, 62]]), P('o2', [[120, 41], [129, 43], [127, 62], [118, 60]]), P('o2', [[160, 33], [168, 33], [166, 45]]), E('o3', 168, 80, 22, 11)],
    under: [E('o2', 70, 106, 60, 10, 3)],
    feats: [P('o', [[141, 44], [146, 14], [163, 34]]), P('o', [[170, 34], [185, 12], [193, 42]]), P('p', [[146, 38], [148, 24], [156, 34]], { noOutline: true }), P('p', [[176, 34], [184, 22], [187, 38]], { noOutline: true }), ...eyes, P('p', [[164, 66], [172, 66], [168, 70]], { noOutline: true }), L('out', 'M162 72 q6 5 12 0', 1.6)],
  };
}
// Pilli: white/brown/black calico cat, sitting, front-ish view.
function pilliSitting() {
  return {
    w: 150, h: 176,
    sil: [E(0, 70, 120, 46, 52), E(0, 82, 56, 33, 29), E(0, 72, 168, 28, 8)],
    base: 'w',
    patches: [E('k', 70, 42, 19, 15, -10), E('g', 98, 41, 16, 12, 10), E('k', 46, 108, 30, 34, -15), E('g', 96, 142, 22, 20), E('g', 40, 150, 14, 12)],
    under: [E('g', 28, 160, 34, 9, -15)],
    feats: [P('k', [[56, 40], [60, 10], [78, 30]]), P('g', [[88, 30], [103, 9], [111, 40]]), E('ce', 71, 55, 4.5, 5.5), E('ce', 94, 55, 4.5, 5.5), E('k', 71, 55, 1.6, 5, 0, { noOutline: true }), E('k', 94, 55, 1.6, 5, 0, { noOutline: true }), P('p', [[79, 64], [87, 64], [83, 68]], { noOutline: true }), L('out', 'M76 72 q7 5 14 0', 1.6)],
  };
}

// Simo: Brazilian terrier, standing, side view, facing right. White with a big
// black saddle, a small black rump patch, grey ticking, a dark head with tan
// cheeks and muzzle, folded ears and a grey collar (from photos/simo.png).
// sniff: head down to the floor.
function simoSide({ sniff = false } = {}) {
  const dy = sniff ? 52 : 0, dx = sniff ? 6 : 0;
  const hd = (p) => p.t === 'e' ? { ...p, x: p.x + dx, y: p.y + dy } : { ...p, pts: p.pts.map(([x, y]) => [x + dx, y + dy]) };
  const head = [E(0, 200, 42, 22, 20), P(0, [[206, 34], [236, 45], [236, 58], [210, 62]])].map(hd);
  return {
    w: 246, h: 172,
    sil: [
      P(0, [[56, 92], [74, 92], [76, 166], [62, 166]]), P(0, [[84, 98], [96, 98], [98, 166], [86, 166]]),
      P(0, [[154, 98], [168, 98], [167, 166], [155, 166]]), P(0, [[176, 98], [188, 98], [190, 166], [178, 166]]),
      E(0, 112, 80, 70, 30), E(0, 168, 84, 24, 28), E(0, 50, 76, 26, 28), E(0, 30, 52, 9, 15, -30),
      P(0, sniff ? [[154, 62], [180, 56], [214, 84], [198, 116]] : [[158, 66], [184, 34], [208, 46], [192, 88]]),
      ...head,
    ],
    base: 'sw',
    patches: [
      E('sk', 110, 60, 38, 24), E('sk', 36, 56, 15, 12),
      E('sd', 72, 100, 5, 5), E('sd', 136, 102, 5, 5), E('sd', 64, 124, 5, 5), E('sd', 92, 76, 5, 5),
      ...[E('sg', 198, 40, 25, 24), P('st', [[214, 46], [236, 48], [236, 58], [212, 62]]), E('st', 205, 55, 9, 7)].map(hd),
      ...(sniff ? [P('sc', [[178, 60], [190, 62], [204, 100], [192, 104]]), P('sc2', [[183, 61], [187, 62], [199, 101], [195, 102]])]
        : [P('sc', [[170, 50], [184, 40], [194, 76], [182, 82]]), P('sc2', [[176, 47], [180, 44], [189, 78], [185, 80]])]),
    ],
    under: [],
    feats: [P('sk', [[184, 30], [200, 17], [214, 22], [222, 38], [204, 36]]), E('e', 212, 39, 4.5, 4.5), E('k2', 236, 50, 5, 5), E('st', 210, 30, 3, 2.5)].map(hd),
  };
}
// Toopertti: Eurasian blue tit, side view, facing right. Blue cap, white
// cheeks, black eye stripe and bib, green back, blue wings, yellow belly.
// fly: wings up, feet tucked in.
function tooperttiSide({ fly = false } = {}) {
  const wing = fly ? [P(0, [[36, 46], [52, 2], [72, 4], [72, 48]])] : [];
  return {
    w: 120, h: 100,
    sil: [E(0, 58, 60, 30, 24), E(0, 86, 40, 19, 18), P(0, [[4, 72], [32, 56], [38, 72], [8, 82]]), ...wing],
    base: 'by',
    patches: [
      E('bg', 54, 42, 30, 13),
      P('bb', fly ? [[30, 0], [80, 0], [74, 50], [34, 50]] : [[30, 48], [74, 46], [68, 70], [28, 72]]),
      P('bw', fly ? [[44, 22], [72, 22], [72, 28], [44, 28]] : [[40, 54], [70, 52], [70, 57], [40, 59]]),
      P('bb', [[0, 60], [34, 52], [40, 84], [0, 88]]),
      E('bt', 86, 24, 21, 11),
      E('bw', 92, 45, 14, 9),
      P('bk', [[68, 30], [108, 31], [108, 40], [70, 41]]),
      P('bk', [[66, 34], [76, 30], [82, 54], [70, 56]]),
      E('bk', 94, 58, 7, 6),
    ],
    under: fly ? [] : [P('bl', [[52, 80], [58, 80], [60, 98], [54, 98]]), P('bl', [[64, 80], [70, 80], [72, 98], [66, 98]])],
    feats: [P('bk', [[104, 35], [116, 39], [104, 43]]), E('e', 96, 35, 3.5, 3.5)],
    eyeHl: false,
  };
}

// ---------- PALETTES ----------
const BASEPAL = {
  g: '#cf8746', g2: '#a8652c', hat: '#7a4f28', hat2: '#5a3818', band: '#1f140c', w: '#f6f1e8', k: '#2c2a31', k2: '#1c1b20', p: '#e7a7a2', e: '#1b1a1f', hl: '#ffffff', n: '#d68d8d', f: '#e8b2a4',
  db: '#7d4b29', db2: '#a06a3c', db3: '#5e361c', tan: '#d8a86e', cr: '#f7f0e2', cr2: '#e8cf9a', cr3: '#efe3c8',
  o: '#f0953d', o2: '#c9681e', o3: '#fbc98a', ce: '#b7d33f', out: '#3b2a20',
  sw: '#f5f2ec', sk: '#2a2830', sg: '#3a3840', sd: '#b4aea8', st: '#b07a4a', sc: '#8d96a0', sc2: '#dfe4ea',
  bt: '#3f7fd6', bb: '#5a8edc', bg: '#9bb04a', by: '#f2d33a', bw: '#ffffff', bk: '#1d1e2b', bl: '#6f7a8a',
};
const PAL = {
  pixel: { ...BASEPAL, g: '#d98a43', w: '#f4efe4', k: '#2e2b38' },
  vector: { ...BASEPAL, g: '#e59a52', g2: '#c0753a', w: '#fffaf2', k: '#3a3640', k2: '#2a2730', p: '#f5aeb0', db: '#8a5530', tan: '#e3b57c' },
  paper: { ...BASEPAL, g: '#c97c3f', w: '#f3ece0', k: '#2f2c33', p: '#e3a29c', o: '#e8873a', cr: '#efe6d4' },
  lowpoly: { ...BASEPAL, g: '#d4823f', w: '#eeeae4', k: '#33313a' },
};

// Hats, drawn on pigSide's head (before the 16px shift). Colours are plain hex.
const dome = (c, x0, x1, top, bot, n = 10) => P(c, [[x0, bot], ...Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (1 - i / n); return [(x0 + x1) / 2 + Math.cos(a) * (x1 - x0) / 2, bot - Math.sin(a) * (bot - top)]; }), [x1, bot]]);
const fedora = (c1, c2, band) => () => [
  P(c1, [[124, 26], [127, -2], [134, -10], [166, -11], [173, -4], [176, 23]]),
  P(band, [[125, 13], [174, 10], [176, 20], [125, 24]]),
  E(c2, 150, 25, 52, 9, -8)];
const down = (dy, f) => () => f().map((p) => p.t === 'e' ? { ...p, y: p.y + dy } : { ...p, pts: p.pts.map(([x, y]) => [x, y + dy]) });
const HATS = {
  fedora: { fi: 'Seikkailuhattu', prims: fedora('#7a4f28', '#5a3818', '#1f140c') },
  pipo: { fi: 'Pakkaspipo', prims: down(4, () => [dome('#4f78b8', 124, 176, -2, 22), P('#ffffff', [[124, 14], [176, 14], [177, 27], [123, 27]]), E('#e9e1f7', 150, -6, 8, 7)]) },
  kokki: { fi: 'Herkkukokin myssy', prims: down(4, () => [E('#ffffff', 150, -2, 24, 13), E('#ffffff', 134, 4, 12, 10), E('#ffffff', 166, 4, 12, 10), P('#ffffff', [[132, 6], [168, 6], [167, 22], [133, 22]]), P('#d8d3c8', [[132, 18], [168, 18], [168, 27], [132, 27]])]) },
  merirosvo: { fi: 'Kapteeni Kurkkuparta', prims: down(4, () => [P('#4b4063', [[116, 25], [126, 2], [150, -8], [174, 2], [184, 25], [150, 17]]), P('#f2c230', [[116, 25], [150, 17], [184, 25], [184, 28], [150, 21], [116, 28]]), E('#ffffff', 150, 6, 5, 4.5)]) },
  lippis: { fi: 'Pölypallolippis', prims: down(4, () => [dome('#d9584a', 126, 174, -2, 25), P('#9e3328', [[168, 19], [202, 21], [200, 28], [168, 27]]), E('#ffffff', 150, -2, 3, 3)]) },
  synttari: { fi: 'Juhlatötterö', prims: down(4, () => [P('#d96bb0', [[130, 26], [150, -14], [170, 26]]), E('#ffe14d', 146, 12, 4, 4), E('#7fe0ff', 156, 2, 3, 3), E('#ffe14d', 158, 20, 3, 3), E('#ffe14d', 150, -14, 6, 6)]) },
  seppele: { fi: 'Voikukkaseppele', prims: down(4, () => [E('#4f9a3c', 150, 24, 28, 5, -6), E('#6cbf4a', 138, 20, 6, 4, -30), E('#6cbf4a', 164, 18, 6, 4, 30), ...[[128, 20, '#ff8fb1'], [151, 13, '#ffffff'], [173, 18, '#ff8fb1']].flatMap(([x, y, c]) => [E(c, x, y, 10, 9), E('#f2c230', x, y, 3.5, 3.5)])]) },
  kruunu: { fi: 'Pomon kruunu', prims: down(4, () => [P('#f2c230', [[128, 26], [126, -4], [138, 8], [150, -12], [162, 8], [174, -4], [172, 26]]), P('#c99a16', [[128, 19], [172, 19], [172, 26], [128, 26]]), E('#d9584a', 150, 10, 4, 4), E('#4f78b8', 136, 14, 3, 3), E('#4f78b8', 164, 14, 3, 3)]) },
  tonttu: { fi: 'Joulumarsun lakki', prims: down(4, () => [P('#d9372b', [[128, 22], [134, 2], [122, -8], [104, -4], [112, -14], [140, -12], [158, -2], [174, 22]]), P('#ffffff', [[124, 16], [176, 16], [177, 28], [123, 28]]), E('#ffffff', 104, -4, 7, 7)]) },
  kulta: { fi: 'Kultainen kunniahattu', prims: fedora('#f2c230', '#c99a16', '#7a4f28') },
  // v4 proposal: Luku 2 hats
  tintti: { fi: 'Tinttipipo', prims: down(4, () => [dome('#3f7fd6', 124, 176, -2, 22), P('#f2d33a', [[124, 14], [176, 14], [177, 27], [123, 27]]), P('#1d1e2b', [[124, 18], [176, 18], [176, 21], [124, 21]]), E('#ffffff', 150, -6, 8, 7)]) },
  etsiva: { fi: 'Salapoliisin hattu', prims: down(4, () => [dome('#9a7a48', 124, 176, -4, 24), P('#7a5a30', [[136, -2], [140, -2], [140, 24], [136, 24]]), P('#7a5a30', [[158, -2], [162, -2], [162, 24], [158, 24]]), P('#7a5a30', [[124, 10], [176, 10], [176, 13], [124, 13]]), P('#6b4f28', [[172, 16], [198, 22], [174, 27]]), P('#6b4f28', [[128, 16], [104, 22], [126, 27]]), E('#6b4f28', 150, -4, 7, 4)]) },
  suihku: { fi: 'Suihkumyssy', prims: down(4, () => [E('#ff9ec7', 150, 6, 30, 18), P('#ff7ab3', [[118, 18], [182, 18], [184, 27], [116, 27]]), E('#ffffff', 138, 0, 3.5, 3.5), E('#ffffff', 160, 4, 3.5, 3.5), E('#ffffff', 148, 12, 3.5, 3.5), E('#ffffff', 170, 12, 3, 3)]) },
  otsalamppu: { fi: 'Otsalamppu', prims: down(4, () => [P('#2c2a31', [[122, 14], [178, 12], [178, 22], [122, 24]]), P('#4a4752', [[160, 4], [184, 4], [184, 26], [160, 26]]), E('#fff5b0', 178, 15, 6, 7), E('#ffffff', 180, 12, 2.5, 2.5)]) },
  karvalakki: { fi: 'Karvalakki', prims: down(4, () => [dome('#7a4f2e', 124, 176, -6, 20), P('#d8b98e', [[118, 10], [182, 10], [184, 26], [116, 26]]), P('#d8b98e', [[122, 22], [140, 22], [138, 46], [124, 44]]), E('#f2c230', 150, 2, 5, 5)]) },
  kypara: { fi: 'Pyöräilykypärä', prims: down(4, () => [dome('#d9372b', 120, 180, -6, 24), P('#1d1e2b', [[136, -4], [142, -4], [142, 14], [136, 14]]), P('#1d1e2b', [[154, -4], [160, -4], [160, 14], [154, 14]]), P('#ffffff', [[120, 18], [180, 18], [180, 24], [120, 24]]), P('#1d1e2b', [[172, 16], [194, 20], [174, 26]])]) },
  porkkana: { fi: 'Porkkanapipo', prims: down(4, () => [P('#f08a2c', [[124, 26], [150, -10], [176, 26]]), P('#c96a1a', [[134, 12], [166, 12], [168, 15], [132, 15]]), P('#c96a1a', [[141, 2], [159, 2], [160, 5], [140, 5]]), P('#4f9a3c', [[144, -6], [136, -16], [150, -10], [164, -16], [156, -6]])]) },
  poro: { fi: 'Poronsarvet', prims: down(4, () => [P('#5b3519', [[124, 22], [176, 22], [176, 27], [124, 27]]), P('#a8754f', [[130, 24], [126, 2], [114, -6], [120, -10], [130, -2], [132, -14], [138, -12], [136, 4], [138, 24]]), P('#a8754f', [[162, 24], [164, 4], [162, -12], [168, -14], [170, -2], [180, -10], [186, -6], [174, 2], [170, 24]]), E('#d9372b', 150, 22, 4, 4)]) },
  tahti: { fi: 'Kultainen joulutähti', prims: down(4, () => [P('#f2c230', Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 12 : 25; return [150 + Math.cos(a) * r, 4 + Math.sin(a) * r]; })), E('#fff5b0', 146, 2, 3, 3)]) },
};

const PIGS = ['toto', 'chico', 'taco'];
function pigArt(style, name, opts = {}) {
  const fig = pigSide(name, { kawaii: style === 'vector' });
  if (style === 'pixel') return renderPixel(fig, PAL.pixel, 30, opts);
  if (style === 'vector') return renderVector(fig, PAL.vector, opts);
  if (style === 'paper') return renderPaper(fig, PAL.paper, { seed: name.length * 13, ...opts });
  return renderLowpoly(fig, PAL.lowpoly, { seed: name.length * 7, ...opts });
}
