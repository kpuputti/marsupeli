// Scripted "bot" helpers used by tests and the debug hook: they drive the
// active guinea pig through the normal input path, one fixed step at a time.

// step(input) must advance the game one fixed step with that input.
export function walkTo(world, x, y, step, maxSteps = 1800, near = 2.5, avoid = null) {
  let path = null, steps = 0, repath = 0, lastX = world.pig.x, lastY = world.pig.y, still = 0;
  while (steps < maxSteps && world.status === 'play') {
    const pig = world.pig;
    if (Math.hypot(pig.x - x, pig.y - y) < near) { step({ x: 0, y: 0 }); return true; }
    if (!path || repath <= 0 || !path.length) {
      path = world.path(pig, [x, y], undefined, typeof avoid === 'function' ? avoid(world) : avoid);
      if (!path || !path.length) path = [[x, y]];
      repath = 30;
    }
    let tgt = path[0];
    while (path.length > 1 && Math.hypot(tgt[0] - pig.x, tgt[1] - pig.y) < 2) { path.shift(); tgt = path[0]; }
    let dx = tgt[0] - pig.x, dy = tgt[1] - pig.y;
    const d = Math.hypot(dx, dy) || 1;
    const sp = Math.min(1, d / 3 + 0.25);
    dx = (dx / d) * sp; dy = (dy / d) * sp;
    if (world.room.slippery) {
      // on wet tiles steer the velocity: brake before the goal and corners
      const full = pig.speed * (pig.wet > 0 ? 0.5 : 1) * (pig.ache ? 0.55 : 1);
      const left = path.length > 1 ? Math.min(Math.hypot(x - pig.x, y - pig.y), d + 6) : d;
      const want = Math.min(full, left * 2.4 + 3);
      const vx = (dx / sp) * want, vy = (dy / sp) * want;
      dx = (vx + (vx - pig.vx) * 1.2) / full; dy = (vy + (vy - pig.vy) * 1.2) / full;
      const m = Math.hypot(dx, dy);
      if (m > 1) { dx /= m; dy /= m; }
      if (m < 0.16) { dx *= 0.16 / (m || 1); dy *= 0.16 / (m || 1); }
    }
    // wiggle when stuck
    if (still > 20) { dx += Math.sin(steps) * 0.8; dy += Math.cos(steps) * 0.8; if (still > 40) { path = null; still = 0; } }
    step({ x: dx, y: dy });
    steps++; repath--;
    if (Math.hypot(pig.x - lastX, pig.y - lastY) < 0.05 && !pig.herd && !(pig.stun > 0)) still++; else still = 0;
    lastX = pig.x; lastY = pig.y;
  }
  step({ x: 0, y: 0 });
  return world.status !== 'play' ? 'ended' : false;
}

export function wait(world, n, step) {
  for (let i = 0; i < n && world.status === 'play'; i++) step({ x: 0, y: 0 });
}

// Headless stepping for unit tests.
export function headless(world) {
  return (input) => world.update(input);
}

// Boxes around uneaten snacks, so a careful bot walks around them.
export const avoidSnacks = (w) => w.items.filter((i) => i.snack && !i.taken).map((i) => ({ x: i.x - 9, y: i.y - 4, w: 18, h: 9 }));
export const avoidPets = (w) => w.pets.filter((p) => !p.gone).map((p) => ({ x: p.x - 22, y: p.y - 14, w: 44, h: 22 }));
