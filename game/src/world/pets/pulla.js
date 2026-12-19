// Pulla, the orange fluffy cat. Passive: naps in the way and won't move.
// Only POMOTA gets her up; she strolls to her next napping spot.
export const pulla = {
  init: (o) => ({ state: 'sleep', spots: o.spots || [], si: 0, solid: o.solid ?? false, zT: 0 }),

  update(p, w, dt) {
    p.t += dt;
    p.moving = false;
    if (p.state === 'grumpy') {
      p.grT -= dt;
      if (p.grT <= 0) p.state = 'walk';
    } else if (p.state === 'walk') {
      const tgt = p.spots[p.si];
      if (!tgt) { p.state = 'sleep'; return; }
      const dx = tgt[0] - p.x, dy = tgt[1] - p.y, d = Math.hypot(dx, dy);
      if (d < 1) {
        p.state = 'sleep'; p.x = tgt[0]; p.y = tgt[1];
        w.emit('pullaMoved', { spot: p.si });
        // with several napping spots she takes turns (free roaming in the kitchen)
        if (p.spots.length > 1) p.si = (p.si + 1) % p.spots.length;
        return;
      }
      const s = Math.min(18 * dt, d);
      p.x += (dx / d) * s; p.y += (dy / d) * s;
      if (Math.abs(dx) > 0.5) p.face = dx > 0 ? 1 : -1;
      p.moving = true;
    }
  },

  react(p, w, kind) {
    if (p.state !== 'sleep') return;
    const tgt = p.spots[p.si];
    const there = tgt && Math.hypot(tgt[0] - p.x, tgt[1] - p.y) < 1;
    if (kind === 'pomota' && tgt && !there) {
      p.state = 'grumpy'; p.grT = 0.7;
      w.sfx('kehrays');
      w.say(p.x, p.y - 22, 'Hrrr...', '#f0953d', 12, 1.2);
      w.emit('pomotaPulla');
    } else if (kind === 'vingu') {
      w.say(p.x, p.y - 20, 'zzz...', '#c9bfff', 11, 1.0);
    } else if (kind === 'pomota') {
      w.say(p.x, p.y - 20, 'Hrrr...', '#f0953d', 11, 1.0);
    }
  },

  box: (p) => { const [bw, bh] = p.box || [26, 7]; return { x: p.x - bw / 2, y: p.y - bh, w: bw, h: bh }; },
};
