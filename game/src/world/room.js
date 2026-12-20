// Room helpers. A room is plain data plus drawing functions:
//   top, bottom      world y range shown by the camera (x is always 0..120)
//   bounds           the walkable floor box
//   solids           feet-level boxes nobody can walk through
//   hides            hiding spots: {x, y, w, h, kind: 'box'|'shadow', at: [x, y]}
//   zones            named boxes (goals, home)
//   props            furniture drawn in y order: {id, x, y, w, h, base, draw(P)}
//   drawBg(P)        walls and floor, drawn once
import { shade } from '../art/pix.js';

export const W = 120;

export function prop(id, x, y, w, h, base, draw, extra = {}) {
  return { id, x, y, w, h, base, draw, ...extra };
}

// ---------- shared room pieces (angled view), from storyboard/angled.js ----------
export function aWall(P, base, stripe, cap, base2, y0 = 64) {
  P.rect(0, y0, 120, 3, cap); P.rect(0, y0 + 3, 120, 34, base);
  if (stripe) for (let x = 3; x < 120; x += 8) P.rect(x, y0 + 3, 3, 34, stripe);
  P.rect(0, y0 + 35, 120, 4, base2);
}
export function aPlanks(P, a, b, seam, y0, y1) {
  for (let y = y0, i = 0; y < y1; y += 6, i++) {
    P.rect(0, y, 120, 6, i % 2 ? a : b); P.rect(0, y + 5, 120, 1, seam);
    for (let x = (i * 23) % 37; x < 120; x += 37) P.rect(x, y, 1, 5, seam);
  }
}
export const aSides = (P, c, y0, y1) => { P.rect(0, y0, 2, y1 - y0, c); P.rect(118, y0, 2, y1 - y0, c); };
export const aFront = (P, c, y) => { P.rect(0, y, 120, 4, c); P.rect(0, y, 120, 1, shade(c, 1.3)); };

// The guinea pig cage: a low pen with bars at the back and sides, open at the front.
// The floor and front rail are drawn into the room background (cageFloor), the
// back bars are a prop, so a pig inside is drawn in front of them.
export function cageFloor(P, x, y) {
  const w = 34, h = 26;
  P.rect(x, y, w, h, '#e9e1f7');
  P.rect(x + 1, y + 1, w - 2, h - 2, '#f4d58d');
  for (let j = y + 3; j < y + h - 2; j += 4) for (let i = x + 2 + ((j - y) % 8 ? 3 : 0); i < x + w - 2; i += 6) P.rect(i, j, 2, 1, '#e9b949');
  for (let j = y; j < y + h; j += 3) { P.rect(x, j, 2, 1, '#8a8499'); P.rect(x + w - 2, j, 2, 1, '#8a8499'); }
  P.rect(x, y, 1, h, '#8a8499'); P.rect(x + w - 1, y, 1, h, '#8a8499');
  P.rect(x, y + h - 2, 8, 2, '#8a8499'); P.rect(x + w - 8, y + h - 2, 8, 2, '#8a8499');
  P.rect(x, y + h - 2, 8, 1, '#b8b2c8'); P.rect(x + w - 8, y + h - 2, 8, 1, '#b8b2c8');
  P.tintRect(x, y + h, w, 2, '#000000', 0.25);
}
export function cage(x, y, id = 'cage') {
  const w = 34;
  return prop(id, x, y - 9, w, 18, y + 2, (P) => {
    for (let i = x; i < x + w; i += 3) P.rect(i, y - 8, 1, 10, '#b8b2c8');
    P.rect(x, y - 9, w, 2, '#8a8499'); P.rect(x, y - 9, w, 1, '#d6d0e6');
    P.rect(x, y - 9, 2, 11, '#8a8499'); P.rect(x + w - 2, y - 9, 2, 11, '#8a8499');
    // little house in the back corner
    P.rect(x + w - 13, y - 2, 11, 10, '#c78755'); P.rect(x + w - 11, y + 2, 5, 6, '#5b3519'); P.rect(x + w - 14, y - 3, 13, 2, '#e0a273');
  }, { cage: true, seeThrough: false });
}
// solids for the cage walls (left, right and back), so you enter through the front
export function cageSolids(x, y) {
  const w = 34, h = 26;
  return [{ x, y: y - 2, w: 2, h: h }, { x: x + w - 2, y: y - 2, w: 2, h: h }, { x, y: y - 2, w, h: 3 }, { x, y: y + h - 3, w: 8, h: 3 }, { x: x + w - 8, y: y + h - 3, w: 8, h: 3 }, { x: x + w - 13, y: y + 1, w: 11, h: 7 }];
}
export const cageZone = (x, y) => ({ x: x + 3, y: y + 4, w: 28, h: 20 });
