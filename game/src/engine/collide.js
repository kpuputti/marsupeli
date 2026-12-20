// Axis-aligned box collision. Boxes are {x, y, w, h} in world pixels.

export const overlaps = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
export const inside = (px, py, b) => px >= b.x && px < b.x + b.w && py >= b.y && py < b.y + b.h;
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// The feet box of a character standing at (x, y) (bottom centre).
export const feetBox = (x, y, w, h) => ({ x: x - w / 2, y: y - h, w, h });

// Move a character with feet box size (bw, bh) from (x, y) by (dx, dy),
// sliding along solids. Returns the new {x, y, hitX, hitY}.
export function moveAndSlide(x, y, dx, dy, bw, bh, solids, bounds) {
  let hitX = false, hitY = false;
  // already sticking out of the room (e.g. moved earlier with a smaller box)? step back in first,
  // otherwise every move would be refused and the character would freeze for good
  if (bounds) {
    x = Math.min(Math.max(x, bounds.x + bw / 2), bounds.x + bounds.w - bw / 2);
    y = Math.min(Math.max(y, bounds.y + bh), bounds.y + bounds.h);
  }
  // something that already overlaps you (a cat lying down on you) never traps you
  const start = feetBox(x, y, bw, bh);
  if (solids.some((s) => overlaps(start, s))) solids = solids.filter((s) => !overlaps(start, s));
  const step = (nx, ny) => {
    const b = feetBox(nx, ny, bw, bh);
    if (bounds && (b.x < bounds.x || b.y < bounds.y || b.x + b.w > bounds.x + bounds.w || b.y + b.h > bounds.y + bounds.h)) return false;
    for (const s of solids) if (overlaps(b, s)) return false;
    return true;
  };
  // Corner help: when blocked, slip around a corner that is only a few pixels off.
  let nudge = 0;
  const corner = (nx, ny, ax, ay) => {
    for (const o of [1, -1, 2, -2, 3, -3]) if (step(nx + o * ax, ny + o * ay)) return Math.sign(o) * 0.5;
    return 0;
  };
  // Move in small sub-steps so fast movers don't tunnel through thin walls.
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 2));
  for (let i = 0; i < n; i++) {
    const sx = dx / n, sy = dy / n;
    if (sx && !hitX) {
      if (step(x + sx, y)) x += sx;
      else if (Math.abs(dy) < Math.abs(dx) * 0.5 && (nudge = corner(x + sx, y, 0, 1)) && step(x, y + nudge)) y += nudge;
      else hitX = true;
    }
    if (sy && !hitY) {
      if (step(x, y + sy)) y += sy;
      else if (Math.abs(dx) < Math.abs(dy) * 0.5 && (nudge = corner(x, y + sy, 1, 0)) && step(x + nudge, y)) x += nudge;
      else hitY = true;
    }
  }
  return { x, y, hitX, hitY };
}

// Is the feet box at (x, y) free?
export function isFree(x, y, bw, bh, solids, bounds) {
  const b = feetBox(x, y, bw, bh);
  if (bounds && (b.x < bounds.x || b.y < bounds.y || b.x + b.w > bounds.x + bounds.w || b.y + b.h > bounds.y + bounds.h)) return false;
  return !solids.some((s) => overlaps(b, s));
}

// Grid path finding (BFS on a 4 px grid) from (x0, y0) to (x1, y1) for a
// character with feet box (bw, bh). Returns waypoints, or null.
export function findPath(x0, y0, x1, y1, bw, bh, solids, bounds, cell = 4) {
  const cols = Math.ceil(bounds.w / cell), rows = Math.ceil(bounds.h / cell);
  const toC = (x, y) => [Math.round((x - bounds.x) / cell), Math.round((y - bounds.y) / cell)];
  const toW = (i, j) => [bounds.x + i * cell, bounds.y + j * cell];
  const free = (i, j) => i >= 0 && j >= 0 && i < cols && j < rows && isFree(...toW(i, j), bw, bh, solids, bounds);
  const [si, sj] = toC(x0, y0);
  let [ei, ej] = toC(x1, y1);
  const snapped = !free(ei, ej);
  if (snapped) {
    // nearest free cell to the goal
    let best = null, bd = 1e9;
    for (let j = ej - 6; j <= ej + 6; j++) for (let i = ei - 6; i <= ei + 6; i++) if (free(i, j)) { const d = (i - ei) ** 2 + (j - ej) ** 2; if (d < bd) { bd = d; best = [i, j]; } }
    if (!best) return null;
    [ei, ej] = best;
  }
  const key = (i, j) => j * cols + i;
  const prev = new Map([[key(si, sj), -1]]);
  const q = [[si, sj]];
  let found = false;
  // a goal inside furniture whose nearest free cell is a pocket that can't be
  // reached (e.g. behind the hay bale): go as close as possible instead.
  // A free goal that can't be reached still returns null.
  let near = null, nd = (si - ei) ** 2 + (sj - ej) ** 2;
  while (q.length) {
    const [i, j] = q.shift();
    if (i === ei && j === ej) { found = true; break; }
    const d = (i - ei) ** 2 + (j - ej) ** 2;
    if (d < nd) { nd = d; near = [i, j]; }
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const ni = i + di, nj = j + dj, k = key(ni, nj);
      if (prev.has(k) || !free(ni, nj)) continue;
      if (di && dj && (!free(i + di, j) || !free(i, j + dj))) continue;
      prev.set(k, key(i, j)); q.push([ni, nj]);
    }
  }
  if (!found) {
    if (!snapped || !near) return null;
    [ei, ej] = near;
  }
  const pts = [];
  for (let k = key(ei, ej); k !== -1; k = prev.get(k)) pts.push(toW(k % cols, Math.floor(k / cols)));
  pts.reverse();
  // keep only the corners
  const out = [];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], c = pts[i + 1];
    if (!c || Math.sign(b[0] - a[0]) !== Math.sign(c[0] - b[0]) || Math.sign(b[1] - a[1]) !== Math.sign(c[1] - b[1])) out.push(b);
  }
  return out;
}
