// The reward cutscene: the guinea pig in a kid's lap, getting petted.
// Ported from storyboard/angled.js rewardScreen(); the hand and hearts move.
import { Pix, pHeart } from '../art/pix.js';
import { pigSprite, heartSprite } from '../art/sprites.js';

let bgCache = null;
function background() {
  if (bgCache) return bgCache;
  const P = new Pix(120, 247, '#47956c');
  for (let y = 6; y < 247; y += 12) P.rect(0, y, 120, 1, '#3d8560');
  P.rect(0, 0, 10, 247, '#2f6b4f'); P.rect(110, 0, 10, 247, '#2f6b4f');
  // the kid, seen from the front, cropped at the chest: striped shirt, jeans lap
  P.rect(24, 0, 72, 118, '#e9c46a');
  for (let y = 4; y < 118; y += 8) P.rect(24, y, 72, 3, '#d9584a');
  P.rect(24, 0, 2, 118, '#c9952a'); P.rect(94, 0, 2, 118, '#c9952a');
  P.rect(10, 20, 15, 80, '#e9c46a'); P.rect(95, 20, 15, 62, '#e9c46a');
  for (let y = 24; y < 100; y += 8) { P.rect(10, y, 15, 3, '#d9584a'); if (y < 82) P.rect(95, y, 15, 3, '#d9584a'); }
  P.rect(12, 112, 96, 30, '#3f6fb5'); P.rect(12, 112, 96, 3, '#5585cc'); P.rect(59, 112, 2, 30, '#2f5590');
  P.ellipse(30, 141, 18, 4, '#3f6fb5'); P.ellipse(90, 141, 18, 4, '#3f6fb5');
  P.rect(16, 142, 34, 105, '#35619f'); P.rect(70, 142, 34, 105, '#35619f'); P.rect(16, 142, 3, 105, '#4a7cc0'); P.rect(70, 142, 3, 105, '#4a7cc0');
  P.rect(50, 142, 20, 105, '#2f6b4f');
  P.rect(24, 110, 72, 3, '#2f5590'); P.rect(57, 109, 6, 5, '#c9952a');
  // left hand resting on the lap
  P.ellipse(24, 112, 8, 5, '#e8b48c'); P.rect(18, 113, 12, 2, '#c98f66'); P.rect(10, 100, 15, 8, '#e9c46a');
  // right sleeve
  P.rect(95, 82, 15, 10, '#e9c46a');
  bgCache = P.toCanvas();
  return bgCache;
}

let handCache = null;
function hand() {
  if (handCache) return handCache;
  const P = new Pix(30, 26, null, 70, 80);
  P.ellipse(96, 94, 9, 6, '#e8b48c');
  [[72, 92], [74, 96], [76, 100]].forEach(([x, y]) => { P.rect(x, y, 16, 3, '#e8b48c'); P.rect(x, y + 2, 16, 1, '#c98f66'); });
  handCache = P.toCanvas();
  return handCache;
}

// pigs: [{name, hat}]; t: seconds since the scene started; offY: scene y offset
export function drawReward(g, viewH, pigs, t, offY, hearts = 3) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#47956c';
  g.fillRect(0, 0, 120, viewH);
  g.drawImage(background(), 0, offY);
  const pet = Math.sin(t * 4);
  const breathe = Math.round((Math.sin(t * 2.2) + 1) / 2);
  if (pigs.length === 1) {
    const s = pigSprite(pigs[0].name, pigs[0].hat, false, 0, 46);
    g.drawImage(s, Math.round(58 - s.width / 2), offY + 126 - s.height + 1 - breathe);
    g.drawImage(hand(), 70 + Math.round(pet * 3), offY + 80 + Math.round(Math.abs(pet) * 2) - breathe);
  } else {
    // the finale: all three in the lap
    const spots = [[34, 128], [86, 128], [60, 120]];
    pigs.forEach((p, i) => {
      const s = pigSprite(p.name, p.hat, i === 0, 0, 30);
      const b = Math.round((Math.sin(t * 2.2 + i) + 1) / 2);
      g.drawImage(s, Math.round(spots[i][0] - s.width / 2), offY + spots[i][1] - s.height + 1 - b);
    });
    g.drawImage(hand(), 64 + Math.round(pet * 6), offY + 78 + Math.round(Math.abs(pet) * 2));
  }
  // floating hearts
  const n = 2 + hearts * 2;
  for (let i = 0; i < n; i++) {
    const k = (t * 0.35 + i / n) % 1;
    const x = 20 + ((i * 37) % 80) + Math.sin(t * 2 + i) * 3;
    const y = offY + 110 - k * 90;
    g.globalAlpha = k < 0.8 ? 1 : (1 - k) * 5;
    g.drawImage(heartSprite(i % 2 ? '#ff8fb1' : '#ff5d8f'), Math.round(x), Math.round(y));
  }
  g.globalAlpha = 1;
  if (pigs.length > 1) {
    // the finale: confetti and snow
    const cols = ['#ffe14d', '#ff5d8f', '#7fe0ff', '#7fcf5f', '#ffffff', '#c9bfff'];
    for (let i = 0; i < 40; i++) {
      const k = (t * (0.18 + (i % 5) * 0.03) + i * 0.137) % 1;
      const x = (i * 29 + Math.sin(t * 1.6 + i) * 6) % 120;
      const y = offY - 10 + k * 160;
      g.fillStyle = cols[i % cols.length];
      if (i % 3 === 0) g.fillRect(Math.round(x), Math.round(y), 1, 1);
      else g.fillRect(Math.round(x), Math.round(y), (Math.floor(t * 6 + i) % 2) + 1, 2 - (Math.floor(t * 6 + i) % 2));
    }
  }
}

// text overlays ("rapsu", "puur...") in screen space
export function rewardTexts(t, offY) {
  const out = [];
  if (Math.floor(t * 1.5) % 2 === 0) out.push([104, offY + 76, 'rapsu', '#ffffff', 12]);
  else out.push([100, offY + 70, 'rapsu', '#ffffff', 12]);
  if (t % 4 > 1) out.push([30, offY + 96, 'puur...', '#fff5b0', 13]);
  return out;
}

export { pHeart };
