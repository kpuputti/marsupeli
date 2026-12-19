// Shared pet movement helpers.
export const PET_BOX = [14, 4];

// Walk toward (tx, ty) along a cached path. Returns true when there.
export function walkTo(p, w, tx, ty, speed, dt, near = 2) {
  const d0 = Math.hypot(tx - p.x, ty - p.y);
  if (d0 <= near) return true;
  if (!p.path || !p.pathTo || Math.hypot(p.pathTo[0] - tx, p.pathTo[1] - ty) > 6 || (p.pathAge = (p.pathAge || 0) + dt) > 0.8) {
    p.path = w.path(p, [tx, ty], PET_BOX) || [[tx, ty]];
    p.pathTo = [tx, ty]; p.pathAge = 0;
  }
  let tgt = p.path[0] || [tx, ty];
  if (Math.hypot(tgt[0] - p.x, tgt[1] - p.y) < 2 && p.path.length > 1) { p.path.shift(); tgt = p.path[0]; }
  const dx = tgt[0] - p.x, dy = tgt[1] - p.y, d = Math.hypot(dx, dy) || 1;
  const s = Math.min(speed * dt, d);
  const r = w.move(p, (dx / d) * s, (dy / d) * s, PET_BOX);
  if (Math.abs(dx) > 0.5) p.face = dx > 0 ? 1 : -1;
  p.moving = true;
  if (r.hitX && r.hitY) { p.path = null; }
  return false;
}

export const distTo = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
