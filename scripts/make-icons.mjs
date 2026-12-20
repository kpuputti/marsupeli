// Makes the app icons (pixel Toto in his fedora) as PNG files, no dependencies.
// Run: node scripts/make-icons.mjs
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { pixelCells, pigFig, PAL } from '../game/src/art/figures.js';

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// the head end of the side sprite, with the hat
const cells = pixelCells(pigFig('toto', 'fedora'), PAL.pixel, 27);
const rows = cells.length, cols = cells[0].length;
let x0 = cols, x1 = 0, y0 = rows, y1 = 0;
cells.forEach((r, j) => r.forEach((c, i) => { if (c) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); } }));
const crop = (cx0) => cells.slice(y0, y1 + 1).map((r) => r.slice(cx0, x1 + 1));

function icon(size, { pad = 0.12 } = {}) {
  const G = 32; // icon grid
  const grid = Array.from({ length: G }, (_, j) => Array.from({ length: G }, (_, i) => {
    const d = Math.hypot(i - 15.5, j - 18);
    return d < 13 ? '#3e3158' : ((i + j) % 4 === 0 && i % 2 === 0) ? '#2a2350' : '#1b1630';
  }));
  // the pig, as much as fits, right-aligned so the face and hat show
  const spr = crop(Math.max(x0, x1 - Math.round(G * (1 - pad)) + 1));
  const h = spr.length, w = spr[0].length;
  const ox = Math.round((G - w) / 2), oy = Math.min(G - h - 3, Math.round((G - h) / 2) + 2);
  spr.forEach((r, j) => r.forEach((c, i) => { if (c && grid[oy + j]?.[ox + i] !== undefined) grid[oy + j][ox + i] = c; }));
  // a little heart
  ['.XX.XX.', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'].forEach((r, j) => [...r].forEach((ch, i) => { if (ch === 'X') grid[3 + j][3 + i] = '#ff5d8f'; }));
  // scale to size
  const raw = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const c = hex(grid[Math.floor((y * G) / size)][Math.floor((x * G) / size)]);
      raw.set(c, y * (size * 3 + 1) + 1 + x * 3);
    }
  }
  return png(size, size, raw);
}

function png(w, h, raw) {
  const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, c]);
  };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

for (const s of [180, 192, 512]) writeFileSync(`game/public/icons/icon-${s}.png`, icon(s));
writeFileSync('game/public/icons/favicon-32.png', icon(32));
console.log('icons written');
