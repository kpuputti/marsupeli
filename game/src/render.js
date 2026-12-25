// Draws the world: game-resolution canvas, scaled up once per frame, then
// text bubbles at screen resolution in the pixel font.
import { Pix, makeCanvas } from './art/pix.js';
import { pigSprite, petSprite, itemSprite, sparkSprite } from './art/sprites.js';
import { overlaps } from './engine/collide.js';

export const GW = 120;
const FONT = "'Pixelify Sans', monospace";

const roomCache = new Map();
function roomArt(room) {
  const key = room.artKey || room.id;
  let a = roomCache.get(key);
  if (a) return a;
  const h = room.bottom - room.top;
  const P = new Pix(GW, h, '#1b1630', 0, room.top);
  room.drawBg(P);
  const props = room.props.map((p) => {
    const Q = new Pix(p.w, p.h, null, p.x, p.y);
    p.draw(Q);
    return { ...p, canvas: Q.toCanvas() };
  });
  a = { bg: P.toCanvas(), props };
  roomCache.set(key, a);
  return a;
}
export function preloadRoom(room) { roomArt(room); }

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.g = makeCanvas(GW, 200);
    this.gctx = this.g.getContext('2d');
    this.scale = 3; this.dpr = 1; this.viewH = 200;
    this.cam = { x: 0, y: 0 };
    this.time = 0;
  }

  resize(cssW, cssH, dpr) {
    this.scale = Math.max(2, Math.min(4, Math.floor(cssW / GW)));
    this.dpr = Math.min(3, dpr || 1);
    this.viewH = Math.ceil(cssH / this.scale);
    this.g.width = GW; this.g.height = this.viewH;
    this.canvas.width = GW * this.scale * this.dpr;
    this.canvas.height = this.viewH * this.scale * this.dpr;
    this.canvas.style.width = `${GW * this.scale}px`;
    this.canvas.style.height = `${this.viewH * this.scale}px`;
    this.cssW = GW * this.scale;
  }

  // Game px covered by the HUD at the top and the controls at the bottom.
  setInsets(topCss, bottomCss) { this.insetTop = topCss / this.scale; this.insetBottom = bottomCss / this.scale; }

  follow(world, snap = false) {
    const room = world.room, pig = world.pig;
    const top = this.insetTop || 0, bot = this.insetBottom || 0;
    const clear = this.viewH - top - bot;
    let ty = pig.y - 10 - top - clear / 2;
    const minY = room.top - top, maxY = room.bottom - this.viewH + bot;
    ty = maxY < minY ? (minY + maxY) / 2 : Math.max(minY, Math.min(maxY, ty));
    this.cam.y = snap ? ty : this.cam.y + (ty - this.cam.y) * 0.12;
  }

  draw(world, dt = 1 / 60) {
    this.time += dt;
    const g = this.gctx, room = world.room, art = roomArt(room);
    const shake = world.fx.shake > 0 ? Math.round((Math.sin(this.time * 90) * 2) * Math.min(1, world.fx.shake * 4)) : 0;
    const cy = Math.round(this.cam.y), cx = shake;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#1b1630';
    g.fillRect(0, 0, GW, this.viewH);
    g.setTransform(1, 0, 0, 1, -cx, -cy);
    g.drawImage(art.bg, 0, room.top);

    (world.mission?.drawFloor ? world.mission : world.room).drawFloor?.(g, world, this);

    // papanat lie flat on the floor
    const pap = itemSprite('papana');
    for (const p of world.papanat) g.drawImage(pap, Math.round(p.x - 2), Math.round(p.y - 2));

    // everything that stands, in y order
    const list = [];
    for (const p of art.props) if (!world.ms.hideProps?.includes(p.id)) list.push({ base: p.base, prop: p });
    for (const it of world.items) if (!it.taken && !it.hidden) list.push({ base: it.y + (it.lift || 0), item: it });
    for (const pet of world.pets) if (!pet.gone) list.push({ base: pet.y + (pet.zBoost || 0), pet });
    world.pigs.forEach((pig, i) => list.push({ base: pig.y + (pig.hidden === 'box' ? 50 : 0) * 0, pig, active: i === world.active }));
    list.sort((a, b) => a.base - b.base);
    const pigs = world.pigs;
    for (const d of list) {
      if (d.prop) this.drawProp(g, d.prop, pigs);
      else if (d.item) this.drawItem(g, d.item);
      else if (d.pet) this.drawPet(g, d.pet, world);
      else this.drawPig(g, d.pig, d.active, world);
    }

    // goal sparkles
    const marks = world.mission?.marks?.(world) || [];
    for (const [x, y, c] of marks) {
      const k = Math.floor(this.time * 6 + x) % 3;
      const s = sparkSprite(c || '#ffe14d');
      g.drawImage(s, Math.round(x - 2 + (k - 1) * 3), Math.round(y - 2 - k * 2));
      if (k !== 1) g.drawImage(s, Math.round(x + 4 - k * 2), Math.round(y - 8 + k));
    }

    this.drawFx(g, world);
    (world.mission?.drawOver ? world.mission : world.room).drawOver?.(g, world, this);

    // scale up
    const ctx = this.ctx, S = this.scale * this.dpr;
    ctx.imageSmoothingEnabled = false;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.g, 0, 0, GW, this.viewH, 0, 0, GW * S, this.viewH * S);
    this.drawTexts(world, cx, cy);
  }

  drawProp(g, p, pigs) {
    let alpha = 1;
    if (p.seeThrough !== false) {
      for (const pig of pigs) {
        if (pig.y < p.base - 1 && pig.y > p.y + 4 && pig.x > p.x - 4 && pig.x < p.x + p.w + 4) { alpha = 0.55; break; }
      }
    }
    g.globalAlpha = alpha;
    g.drawImage(p.canvas, p.x, p.y);
    g.globalAlpha = 1;
  }

  drawItem(g, it) {
    const s = itemSprite(it.kind);
    const bob = it.float ? Math.round(Math.sin(this.time * 4 + it.id) * 1) : 0;
    g.drawImage(s, Math.round(it.x - s.width / 2), Math.round(it.y - s.height + 1 + bob - (it.lift || 0)));
  }

  shadow(g, x, y, w) {
    g.fillStyle = 'rgba(0,0,0,0.28)';
    g.fillRect(Math.round(x - w / 2) + 1, Math.round(y - 1), w - 2, 2);
    g.fillRect(Math.round(x - w / 2) + 2, Math.round(y), w - 4, 1);
  }

  drawPig(g, pig, active, world) {
    if (pig.hidden === 'box') {
      // just two eyes peeking out
      const blink = Math.floor(this.time * 2) % 5 === 0;
      if (!blink) { g.fillStyle = '#ffffff'; g.fillRect(Math.round(pig.x) - 3, Math.round(pig.y) - 11, 2, 2); g.fillRect(Math.round(pig.x) + 2, Math.round(pig.y) - 11, 2, 2); g.fillStyle = '#1b1a1f'; g.fillRect(Math.round(pig.x) - 2, Math.round(pig.y) - 10, 1, 1); g.fillRect(Math.round(pig.x) + 3, Math.round(pig.y) - 10, 1, 1); }
      return;
    }
    const frame = pig.moving ? Math.floor(pig.walkT * 8) % 2 : 0;
    const s = pigSprite(pig.name, pig.hat, pig.face < 0, frame);
    const bob = pig.moving && frame ? 1 : 0;
    const x = Math.round(pig.x - s.width / 2), y = Math.round(pig.y - s.height + 1 - bob);
    this.shadow(g, pig.x, pig.y, s.width - 4);
    if (active && world.pigs.length > 1) {
      // marker over the active pig
      g.fillStyle = '#ffe14d';
      const my = y - 5 + Math.round(Math.sin(this.time * 6));
      g.fillRect(Math.round(pig.x) - 2, my, 5, 1); g.fillRect(Math.round(pig.x) - 1, my + 1, 3, 1); g.fillRect(Math.round(pig.x), my + 2, 1, 1);
    }
    if (pig.hidden) g.globalAlpha = 0.4;
    g.drawImage(s, x, y);
    g.globalAlpha = 1;
    if (pig.wet > 0) {
      g.fillStyle = '#7fe0ff';
      for (let i = 0; i < 3; i++) { const k = (this.time * 3 + i / 3) % 1; g.fillRect(x + 4 + i * 6, y + 4 + Math.round(k * 10), 1, 2); }
    }
    if (pig.carry) {
      const c = itemSprite(pig.carry);
      g.drawImage(c, Math.round(pig.x - c.width / 2 - pig.face * 2), y + 2 - c.height + 4);
    }
    if (pig.ache) {
      g.fillStyle = '#ff9d3c';
      const k = Math.floor(this.time * 8) % 2;
      g.fillRect(x - 2 + k, y + 8, 2, 1); g.fillRect(x + s.width + k, y + 6, 2, 1);
    }
  }

  drawPet(g, p, world) {
    const R = PET_DRAW[p.kind];
    if (R) R.call(this, g, p, world);
  }

  drawFx(g, world) {
    const f = world.fx;
    for (const p of f.parts) {
      g.fillStyle = p.c;
      if (p.star) { g.fillRect(Math.round(p.x), Math.round(p.y) - 1, 1, 3); g.fillRect(Math.round(p.x) - 1, Math.round(p.y), 3, 1); }
      else g.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
    }
    for (const r of f.rings) {
      const k = r.t / r.life, rad = 6 + k * r.max;
      g.fillStyle = r.color;
      g.globalAlpha = 1 - k;
      for (let a = 0; a < Math.PI * 2; a += 0.18) g.fillRect(Math.round(r.x + Math.cos(a) * rad), Math.round(r.y + Math.sin(a) * rad * 0.6), 1, 1);
      g.globalAlpha = 1;
    }
    for (const b of f.beams) {
      g.fillStyle = '#ff5d5d';
      g.globalAlpha = 1 - b.t / b.life;
      for (let d = 6; d < b.len; d += 5) g.fillRect(Math.round(b.x + b.dx * d), Math.round(b.y + b.dy * d), 2, 1);
      g.globalAlpha = 1;
    }
  }

  // one text bubble at full resolution, at game coordinates (x, y) minus the camera
  text(x, y, text, color, size, alpha = 1, cx = 0, cy = 0) {
    const ctx = this.ctx, S = this.scale * this.dpr, k = (this.scale / 3) * this.dpr;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = alpha;
    ctx.font = `${Math.round(size * k)}px ${FONT}`;
    ctx.lineWidth = 4 * k;
    ctx.strokeStyle = '#0b0a14';
    const px = Math.round((x - cx) * S), py = Math.round((y - cy) * S);
    ctx.strokeText(text, px, py);
    ctx.fillStyle = color;
    ctx.fillText(text, px, py);
    ctx.globalAlpha = 1;
  }

  // Draw a full-screen game-resolution picture made by fn(g, viewH), then texts.
  drawScene(fn, texts = []) {
    const g = this.gctx;
    g.setTransform(1, 0, 0, 1, 0, 0);
    fn(g, this.viewH);
    const ctx = this.ctx, S = this.scale * this.dpr;
    ctx.imageSmoothingEnabled = false;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.g, 0, 0, GW, this.viewH, 0, 0, GW * S, this.viewH * S);
    for (const t of texts) this.text(t[0], t[1], t[2], t[3], t[4]);
  }

  // text bubbles at full resolution
  drawTexts(world, cx, cy) {
    const draw = (x, y, text, color, size, alpha = 1) => this.text(x, y, text, color, size, alpha, cx, cy);
    for (const t of world.fx.texts) {
      const a = t.t > t.life - 0.25 ? (t.life - t.t) / 0.25 : 1;
      draw(t.x, t.y - Math.min(6, t.t * 14), t.text, t.color, t.size, a);
    }
    // sleeping pets snore
    for (const p of world.pets) {
      if (p.state === 'sleep' && !p.gone) {
        const k2 = Math.floor(this.time * 1.5 + p.id) % 3;
        if (k2 > 0) draw(p.x + 12, p.y - 16, 'z', '#c9bfff', 12, 0.9);
        if (k2 > 1) draw(p.x + 17, p.y - 22, 'Z', '#c9bfff', 16, 0.9);
      }
    }
    for (const l of world.mission?.labels?.(world) || []) draw(l[0], l[1], l[2], l[3] || '#c9bfff', l[4] || 10, 0.95);
  }
}

// ---------- pets ----------
const PET_DRAW = {
  tikva(g, p) {
    const s = petSprite('tikva', p.face < 0);
    const bob = p.moving ? Math.floor(this.time * 10) % 2 : 0;
    const sniff = (p.state === 'sniff' && p.sniffT > 0) || p.busy > 0 ? Math.floor(this.time * 8) % 2 : 0;
    this.shadow(g, p.x, p.y, s.width - 6);
    g.drawImage(s, Math.round(p.x - s.width / 2), Math.round(p.y - s.height + 1 - bob + sniff));
  },
  pulla(g, p) {
    const s = petSprite(p.state === 'sleep' && !(p.lookT > 0) && !(p.hissT > 0) ? 'pulla' : 'pullaAwake', p.face < 0);
    const bob = p.moving ? Math.floor(this.time * 6) % 2 : 0;
    if (!p.noShadow) this.shadow(g, p.x, p.y, s.width - 4);
    g.drawImage(s, Math.round(p.x - s.width / 2), Math.round(p.y - s.height + 1 - bob));
  },
  taika(g, p) {
    const s = petSprite('taika', p.face < 0);
    const bob = p.moving ? Math.floor(this.time * 8) % 2 : 0;
    this.shadow(g, p.x, p.y, s.width - 8);
    g.drawImage(s, Math.round(p.x - s.width / 2), Math.round(p.y - s.height + 1 - bob));
    if (p.state === 'lick') {
      const tx = Math.round(p.x + p.face * (s.width / 2 - 2)), ty = Math.round(p.y - s.height * 0.4);
      g.fillStyle = '#ff8fb1';
      g.fillRect(p.face > 0 ? tx : tx - 6, ty, 6, 3);
    }
  },
  nose(g, p) {
    // a giant friendly snout poking in from the bottom edge
    const tip = Math.round(p.edge - p.depth), x = Math.round(p.x);
    if (p.depth < 1) return;
    g.fillStyle = '#e3cf9f'; g.fillRect(x - 13, tip + 6, 26, p.edge - tip + 10);
    g.fillStyle = '#f7f0e2'; g.fillRect(x - 12, tip + 5, 24, p.edge - tip + 10);
    g.fillStyle = '#efe3c8'; g.fillRect(x - 12, tip + 14, 24, 3);
    g.fillStyle = '#f7f0e2'; g.fillRect(x - 10, tip + 2, 20, 6); g.fillRect(x - 7, tip, 14, 3);
    g.fillStyle = '#2b2b33'; g.fillRect(x - 4, tip - 1, 8, 5); g.fillRect(x - 3, tip - 2, 6, 1);
    g.fillStyle = '#8d8a99'; g.fillRect(x - 2, tip - 1, 2, 1);
    g.fillStyle = '#c9b48a'; g.fillRect(x - 8, tip + 9, 1, 1); g.fillRect(x + 6, tip + 10, 1, 1); g.fillRect(x - 5, tip + 11, 1, 1);
    if (Math.floor(this.time * 8) % 2) { g.fillStyle = '#ffffff'; g.fillRect(x - 7, tip - 4, 1, 1); g.fillRect(x + 6, tip - 5, 1, 1); }
  },
  pilli(g, p) {
    if (p.lurking) {
      // in a box: only the ear tips wiggle when the box rustles
      if (p.state === 'rustle') {
        const k = Math.floor(this.time * 14) % 2, x = Math.round(p.x) + k, y = Math.round(p.y) - 16;
        g.fillStyle = '#2c2a31'; g.fillRect(x - 4, y, 2, 2); g.fillRect(x + 2, y, 2, 2);
        g.fillStyle = '#e2bd8e'; g.fillRect(x - 6 - k, y + 6, 1, 1); g.fillRect(x + 6 + k, y + 5, 1, 1);
      }
      return;
    }
    const s = petSprite('pilli', p.face < 0);
    const bob = p.moving ? Math.floor(this.time * 12) % 2 : 0;
    const hop = p.state === 'pounce' ? Math.round(Math.abs(Math.sin(this.time * 14)) * 3) : p.state === 'startled' ? 3 : p.busyKind === 'play' && p.busy > 0 ? Math.round(Math.abs(Math.sin(this.time * 9)) * 3) : Math.round(p.hop || 0);
    if (!p.noShadow) this.shadow(g, p.x, p.y, s.width - 2);
    g.drawImage(s, Math.round(p.x - s.width / 2), Math.round(p.y - s.height + 1 - bob - hop));
    if (p.state === 'play' || p.state === 'chase') {
      // swishing tail
      g.fillStyle = '#c98f4a';
      const k = Math.floor(this.time * 6) % 2;
      g.fillRect(Math.round(p.x - p.face * 9), Math.round(p.y - 6 - k * 2), 2, 4);
    }
  },
};
PET_DRAW.simo = function (g, p) {
  if (p.state === 'shy' && p.hiding) {
    // hiding: only his dark head peeks out now and then
    if (!p.peek) return;
    const x = Math.round(p.x), y = Math.round(p.y);
    g.fillStyle = '#2a2830'; g.fillRect(x - 4, y - 7, 8, 6);
    g.fillStyle = '#ffffff'; g.fillRect(x - 3, y - 5, 2, 2); g.fillRect(x + 1, y - 5, 2, 2);
    g.fillStyle = '#1b1a1f'; g.fillRect(x - 2, y - 4, 1, 1); g.fillRect(x + 2, y - 4, 1, 1);
    return;
  }
  const sniffing = p.state === 'sniff' || (p.state === 'trail' && !p.moving);
  const kind = sniffing ? 'simoSniff' : p.moving && Math.floor(this.time * 8) % 2 ? 'simoWalk' : 'simo';
  const s = petSprite(kind, p.face < 0);
  const bob = p.moving ? Math.floor(this.time * 10) % 2 : sniffing ? Math.floor(this.time * 8) % 2 : 0;
  this.shadow(g, p.x, p.y, s.width - 6);
  g.drawImage(s, Math.round(p.x - s.width / 2), Math.round(p.y - s.height + 1 - bob - (p.hop || 0)));
};
PET_DRAW.toopertti = function (g, p) {
  if (p.gone || p.hidden) return;
  const flying = p.state === 'fly' || p.flying;
  const s = petSprite(flying ? (Math.floor(this.time * 14) % 2 ? 'tooFlap' : 'tooFly') : 'toopertti', p.face < 0);
  // knocking: the head bobs at the glass
  const peck = p.state === 'knock' ? Math.floor(this.time * 9) % 2 : p.pecking ? Math.floor(this.time * 6) % 2 : 0;
  g.drawImage(s, Math.round(p.x - s.width / 2 + peck * (p.face < 0 ? -1 : 1)), Math.round(p.y - s.height + 1));
  if (p.state === 'chirp') {
    // the note that shows where the next knock comes
    const k = Math.floor(this.time * 3) % 2;
    g.fillStyle = '#7fe0ff';
    const nx = Math.round(p.x + 6), ny = Math.round(p.y - s.height - 5 - k * 2);
    g.fillRect(nx, ny, 1, 5); g.fillRect(nx + 1, ny, 2, 1); g.fillRect(nx - 2, ny + 4, 2, 2);
  }
};
// filled in by modules that add pets later (keeps this file small)
export const PET_EXTRA = {};
