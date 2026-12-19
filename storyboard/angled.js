// Marsupeli storyboard v3: the chosen camera (angled top-down pixel art),
// mission list, reward screen and more gameplay scenes.

const MISSIONS = [
  { t: 'Heinävarkaus', en: 'Hay heist', pig: 'taco', pets: 'Tikva, Pulla', fi: 'Hae heinät ikkunan alta.', desc: 'Sneak to the hay bale under the window. Tikva guards it, but stops to sniff any papana you drop.' },
  { t: 'Kurkkuryöstö', en: 'Cucumber heist', pig: 'chico', pets: 'Pulla', fi: 'Kerää vihannekset keittiön laatikosta.', desc: 'Get the vegetables from the crate. Pulla naps in the way and won’t budge, so POMOTA her aside. Don’t snack too much on the way!' },
  { t: 'Kultainen porkkana', en: 'The golden carrot', pig: 'toto', pets: 'Pilli', fi: 'Hae kultainen porkkana lastenhuoneesta.', desc: 'Toto’s treasure hunt in the kids’ room. Grab the golden carrot from the book pile, then run, because Pilli sends a yarn ball rolling after you.' },
  { t: 'Sohvan alla', en: 'Under the sofa', pig: 'toto', pets: 'Taika', fi: 'Etsi kolikko ja sukka pölypallojen seasta.', desc: 'Find lost things among the dust bunnies. Taika pokes her nose in, but one VINGU! and she backs off.' },
  { t: 'Ovikello soi!', en: 'Doorbell!', pig: 'taco', pets: 'Tikva', fi: 'Vieraita tulossa! Piiloudu ennen kuin ovi aukeaa.', desc: 'Guests are coming! Find a hiding spot within 10 seconds. Careful: your papanat show where you went.' },
  { t: 'Pillin leikkitunti', en: 'Pilli’s playtime', pig: 'any', pets: 'Pilli, Pulla', fi: 'Johdata Pilli lankakerän luo.', desc: 'Playful Pilli chases anything that moves. Lead her to the yarn ball so she leaves you alone. Pulla sleeps through it all.' },
  { t: 'Voikukkajahti', en: 'Dandelion hunt', pig: 'chico', pets: 'Taika', fi: 'Kerää 5 voikukkaa, mutta älä ahmi.', desc: 'Collect five dandelions around the living room. Every one you eat fills the stomach meter, so carry them home instead.' },
  { t: 'Kotiin ennen lapsia', en: 'Home before the kids', pig: 'all', pets: 'Kaikki', fi: 'Kaikki kolme häkkiin ennen kuin lapset tulevat!', desc: 'Finale: switch between all three guinea pigs and get everyone back to the cage before the kids get home from school. Tikva helps by herding. Reward: lap time for all three.' },
];

// tiny pixel heart (7x6) as inline svg
function pixHeart(fill = '#ff5d8f', size = 14) {
  const g = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
  let r = '';
  g.forEach((row, y) => [...row].forEach((c, x) => { if (c === 'X') r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${fill}"/>`; }));
  r += `<rect x="1" y="1" width="1" height="1" fill="#ffffff" opacity="${fill === '#ff5d8f' ? 0.8 : 0}"/>`;
  return `<svg class="heart" viewBox="0 0 7 6" width="${size}" height="${(size * 6) / 7}" shape-rendering="crispEdges">${r}</svg>`;
}
const hearts = (n, size) => [0, 1, 2].map((i) => pixHeart(i < n ? '#ff5d8f' : '#3a3358', size)).join('');
function pHeart(P, x, y, c = '#ff5d8f') {
  ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'].forEach((row, j) => [...row].forEach((ch, i) => { if (ch === 'X') P.set(x + i, y + j, c); }));
  P.set(x + 1, y + 1, '#ffffff');
}

// ---------- mission list screen ----------
function missionListScreen() {
  const state = [3, 2, -1, 0, 0, 0, 0, 0]; // hearts; -1 = current, 0 = locked (after current)
  const rows = MISSIONS.map((m, i) => {
    const st = state[i] > 0 ? 'done' : state[i] === -1 ? 'now' : 'locked';
    const icon = m.pig === 'all' ? '<span class="all3">×3</span>' : m.pig === 'any' ? '<span class="all3">?</span>' : pixPortrait(m.pig);
    return `<div class="mrow ${st}"><span class="mn">${i + 1}</span><span class="mi">${st === 'locked' && i > 3 ? '<span class="all3">?</span>' : icon}</span>
      <span class="mt"><b>${st === 'locked' && i > 3 ? '? ? ?' : m.t}</b><small>${st === 'locked' && i > 3 ? 'lukittu' : m.pets}</small></span>
      <span class="mh">${st === 'done' ? hearts(state[i], 13) : st === 'now' ? '<em>UUSI!</em>' : ''}</span></div>`;
  }).join('');
  return `<div class="select sel-pixel mlist">
    <div class="sel-logo">TEHTÄVÄT</div>
    <div class="sel-title">Talon seikkailut</div>
    <div class="mrows">${rows}</div>
    <div class="sel-btn">Pelaa ▸</div>
  </div>`;
}

// ---------- shared room pieces (angled view) ----------
function aWall(P, base, stripe, cap, base2) {
  P.rect(0, 64, 120, 3, cap); P.rect(0, 67, 120, 34, base);
  if (stripe) for (let x = 3; x < 120; x += 8) P.rect(x, 67, 3, 34, stripe);
  P.rect(0, 99, 120, 4, base2);
}
function aPlanks(P, a, b, seam, y0 = 103) {
  for (let y = y0, i = 0; y < 247; y += 6, i++) {
    P.rect(0, y, 120, 6, i % 2 ? a : b); P.rect(0, y + 5, 120, 1, seam);
    for (let x = (i * 23) % 37; x < 120; x += 37) P.rect(x, y, 1, 5, seam);
  }
}
const aSides = (P, c = '#3e3158') => { P.rect(0, 64, 2, 183, c); P.rect(118, 64, 2, 183, c); };

// =====================================================================
// Toto: the golden carrot in the kids' room. Playful Pilli rolls a yarn ball.
// =====================================================================
function sceneTotoCarrot() {
  const P = new Pix(120, 247, '#1b1630');
  let ov = '';
  aWall(P, '#4a6fa5', '#5279b0', '#7d9fd6', '#2f4a78');
  // rocket poster
  P.rect(46, 70, 16, 21, '#f1ece2'); P.rect(47, 71, 14, 19, '#1f2f57');
  P.rect(53, 74, 3, 9, '#e9e1f7'); P.rect(54, 73, 1, 1, '#d9584a'); P.rect(52, 81, 1, 3, '#d9584a'); P.rect(56, 81, 1, 3, '#d9584a'); P.rect(54, 84, 1, 3, '#ffb44d');
  [[49, 74], [59, 76], [50, 86], [58, 87]].forEach(([x, y]) => P.set(x, y, '#ffe14d'));
  // window with curtains
  P.rect(80, 70, 28, 22, '#e9e1f7'); P.rect(82, 72, 24, 18, '#7fc8f0'); P.rect(82, 84, 24, 6, '#a8dcf5'); P.rect(93, 72, 2, 18, '#e9e1f7');
  P.rect(85, 75, 6, 2, '#ffffff'); P.rect(97, 78, 7, 2, '#ffffff');
  P.rect(77, 68, 4, 27, '#d9584a'); P.rect(107, 68, 4, 27, '#d9584a'); P.rect(77, 68, 34, 2, '#9e3328');
  aPlanks(P, '#c99a63', '#d4a66d', '#a87a48');
  aSides(P, '#2f4a78');
  P.tintPoly([[82, 103], [106, 103], [112, 128], [86, 128]], '#fff6c8', 0.2);
  // bed
  P.rect(4, 80, 38, 8, '#8f5d34'); P.rect(4, 80, 38, 1, '#b07a49');
  P.rect(5, 88, 36, 34, '#f1ece2'); P.rect(8, 90, 14, 7, '#ffffff'); P.rect(8, 96, 14, 1, '#d8d1c4');
  for (let y = 99; y < 122; y += 4) for (let x = 5; x < 41; x += 4) P.rect(x + ((y / 4) % 2) * 2, y, 2, 2, '#e9796a');
  P.rect(5, 99, 36, 23, '#d9584a'); for (let y = 99; y < 122; y += 4) for (let x = 5; x < 41; x += 4) P.rect(x + (((y - 99) / 4) % 2) * 2, y, 2, 2, '#e9796a');
  P.rect(5, 122, 36, 6, '#7a4a2a'); P.rect(5, 128, 3, 3, '#5b3519'); P.rect(38, 128, 3, 3, '#5b3519');
  P.tintRect(4, 131, 38, 2, '#000000', 0.25);
  // toy box with a ball and a teddy ear
  P.ellipse(99, 109, 4, 4, '#4f78b8'); P.set(98, 107, '#8fb0e6'); P.ellipse(107, 108, 3, 3, '#a8754f');
  P.rect(92, 110, 24, 5, '#f4d58d'); P.rect(92, 115, 24, 13, '#e9b949'); P.rect(92, 120, 24, 1, '#c9952a'); P.rect(101, 118, 6, 4, '#d9584a');
  P.tintRect(92, 128, 24, 2, '#000000', 0.25);
  // round rug
  P.ellipse(60, 168, 42, 17, '#4f8a3f'); P.ellipse(60, 168, 39, 15, '#8fd16f'); P.ellipse(60, 168, 28, 10, '#4f8a3f'); P.ellipse(60, 168, 26, 9, '#8fd16f');
  // book-pile pedestal with the golden carrot + spotlight
  P.tintPoly([[52, 103], [68, 103], [78, 160], [42, 160]], '#fff6c8', 0.18);
  [[48, 156, 24, '#d9584a'], [50, 151, 20, '#4f78b8'], [49, 146, 22, '#e9c46a']].forEach(([x, y, w, c]) => { P.rect(x, y, w, 2, shade(c, 1.2)); P.rect(x, y + 2, w, 3, c); P.rect(x + 1, y + 3, w - 2, 1, '#f1ece2'); });
  P.tintRect(47, 161, 26, 2, '#000000', 0.3);
  P.poly([[50, 142], [68, 138], [68, 145]], '#e0a920'); P.poly([[52, 141], [68, 139], [68, 142]], '#ffd23f'); P.rect(60, 140, 4, 1, '#fff5b0');
  P.rect(68, 137, 2, 4, '#6cbf4a'); P.rect(70, 135, 2, 4, '#4f9a3c'); P.rect(69, 133, 1, 3, '#6cbf4a');
  spark(P, 46, 134); spark(P, 74, 132); spark(P, 60, 128, '#fff5b0');
  ov += ptxt(60, 122, 'Kultainen porkkana', { size: 11, fill: '#ffe14d', anchor: 'middle' });
  // playful Pilli and the rolling yarn ball
  const pb = P.feet(sp(pilliSitting(), 15, true), 104, 180);
  P.line([pb.x + 3, pb.y + 15], [86, 186], '#d96bb0');
  P.ellipse(80, 186, 7, 7, '#a8458a'); P.ellipse(80, 185, 6, 6, '#d96bb0');
  P.line([75, 182], [85, 188], '#f29ad0'); P.line([76, 187], [84, 181], '#f29ad0'); P.line([78, 180], [79, 191], '#f29ad0');
  P.tintEllipse(80, 193, 7, 1.5, '#000000', 0.3);
  [[90, 181], [92, 185], [90, 189]].forEach(([x, y]) => P.rect(x, y, 4, 1, '#ffffff'));
  ov += ptxt(104, 152, 'Leikitään!', { size: 11, fill: '#f29ad0', anchor: 'middle' });
  ov += ptxt(104, 191, 'Pilli', { size: 11, fill: '#c9bfff', anchor: 'middle' });
  // Toto, with his hat
  const tb = P.feet(sp(pigSide('toto'), 22), 44, 194);
  ov += ptxt(44, tb.y - 2, '!', { size: 18, fill: '#ffe14d', anchor: 'middle' });
  return pixScene(P, ov) + hud('pixel', {
    kicker: 'TEHTÄVÄ 3', title: 'Kultainen porkkana', obj: 'Hae porkkana kirjapinon päältä. Pilli haluaa leikkiä!',
    portrait: pixPortrait('toto'),
    meters: [{ label: 'MELU', value: 0.5, color: '#ff9d3c', note: 'Pilli innostui!' }],
    action: 'VINGU!', papana: '×3', joy: [14, -8],
  });
}

// =====================================================================
// Chico: kitchen vegetable crate. Passive Pulla naps in the way.
// =====================================================================
function sceneChicoKitchen() {
  const P = new Pix(120, 247, '#1b1630');
  let ov = '';
  P.rect(0, 58, 120, 3, '#b8e0cf'); P.rect(0, 61, 120, 30, '#7fb8a2');
  // window over the counter
  P.rect(38, 64, 24, 16, '#e9e1f7'); P.rect(40, 66, 20, 12, '#7fc8f0'); P.rect(49, 66, 2, 12, '#e9e1f7'); P.rect(42, 68, 5, 2, '#ffffff');
  // backsplash tiles
  for (let x = 0; x < 82; x += 6) for (let y = 80; y < 88; y += 4) { P.rect(x, y, 6, 4, '#f6efe0'); P.rect(x, y, 6, 1, '#d9cfb8'); P.rect(x, y, 1, 4, '#d9cfb8'); }
  // counter + cabinets
  P.rect(0, 86, 82, 5, '#efe9dc'); P.rect(0, 86, 82, 1, '#ffffff'); P.rect(0, 91, 82, 18, '#4f9a7a'); P.rect(0, 109, 82, 2, '#2f6b55');
  for (let x = 13; x < 82; x += 14) P.rect(x, 92, 1, 16, '#2f6b55');
  for (let x = 9; x < 82; x += 14) P.rect(x, 99, 2, 2, '#e9c46a');
  P.rect(12, 79, 12, 8, '#8a8499'); P.rect(11, 79, 14, 2, '#a8a2b8'); P.rect(16, 76, 4, 3, '#6d6684'); // pot
  P.rect(66, 79, 6, 7, '#b4583a'); P.rect(64, 73, 3, 6, '#6cbf4a'); P.rect(68, 70, 3, 9, '#4f9a3c'); P.rect(71, 74, 3, 5, '#6cbf4a'); // herb pot
  // fridge with magnets
  P.rect(84, 56, 22, 55, '#d6d0e6'); P.rect(84, 56, 22, 2, '#efeaf7'); P.rect(84, 76, 22, 1, '#a8a2b8'); P.rect(103, 62, 1, 10, '#8a8499'); P.rect(103, 80, 1, 14, '#8a8499');
  P.rect(88, 82, 4, 4, '#d9584a'); P.rect(94, 86, 4, 3, '#4f78b8'); P.rect(89, 90, 6, 5, '#f1ece2'); P.rect(90, 91, 4, 1, '#d9584a');
  // doorway
  P.rect(107, 60, 13, 51, '#8f5d34'); P.rect(109, 62, 11, 49, '#120e22');
  // checker floor
  for (let y = 111; y < 247; y += 8) for (let x = 0; x < 120; x += 8) P.rect(x, y, 8, 8, ((x + y - 111) / 8) % 2 ? '#d9c79f' : '#efe3c8');
  P.tintRect(0, 111, 120, 2, '#000000', 0.25);
  aSides(P, '#4f7f6c');
  // vegetable crate (goal)
  P.rect(9, 112, 10, 3, '#4f9a3c'); P.rect(10, 112, 8, 1, '#7fcf5f');
  P.poly([[20, 116], [29, 111], [30, 114]], '#f08a2c'); P.rect(29, 110, 2, 2, '#4f9a3c');
  P.ellipse(16, 117, 3, 2, '#d9584a'); P.ellipse(24, 117, 3, 2, '#6cbf4a');
  P.rect(6, 118, 26, 3, '#c49a6c'); P.rect(6, 121, 26, 12, '#a8754f');
  for (let y = 124; y < 133; y += 4) P.rect(6, y, 26, 1, '#7a4e33');
  P.tintRect(6, 133, 26, 2, '#000000', 0.3);
  spark(P, 4, 110); spark(P, 34, 108); spark(P, 20, 104, '#fff5b0');
  ov += ptxt(19, 101, 'Vihannekset', { size: 11, fill: '#ffe14d', anchor: 'middle' });
  // table + chair
  [[42, 158], [76, 158]].forEach(([x, y]) => P.rect(x, y, 3, 14, '#5b3519'));
  P.rect(40, 144, 40, 10, '#c78755'); P.rect(40, 144, 40, 1, '#e0a273'); P.rect(40, 154, 40, 4, '#7a4a2a');
  P.tintRect(40, 172, 40, 2, '#000000', 0.25);
  P.ellipse(52, 148, 5, 2.5, '#f1ece2'); P.rect(65, 145, 4, 5, '#4f78b8');
  P.rect(86, 136, 12, 16, '#d9584a'); P.rect(86, 136, 12, 1, '#ff8a7a'); P.rect(84, 152, 16, 4, '#e86a5a'); P.rect(84, 156, 16, 3, '#9e3328'); P.rect(85, 159, 2, 9, '#9e3328'); P.rect(97, 159, 2, 9, '#9e3328');
  // passive Pulla napping in the way
  P.feet(sp(pullaLying(), 22), 20, 152);
  ov += ptxt(34, 141, 'z', { size: 12, fill: '#c9bfff' }) + ptxt(38, 136, 'Z', { size: 16, fill: '#c9bfff' });
  ov += ptxt(20, 164, 'Pulla', { size: 11, fill: '#c9bfff', anchor: 'middle' });
  // Chico, staring her down
  const cb = P.feet(sp(pigSide('chico'), 21, true), 66, 192);
  const eye = [cb.x + 3, cb.y + 6];
  for (let t = 0.1; t < 0.9; t += 0.09) { const x = eye[0] + (30 - eye[0]) * t, y = eye[1] + (146 - eye[1]) * t; P.rect(Math.round(x), Math.round(y), 2, 1, '#ff5d5d'); }
  ov += ptxt(76, 174, 'POMOTA!', { size: 12, fill: '#ff5d5d' });
  // a snack he already ate
  P.poly([[86, 196], [90, 192], [95, 194], [91, 197]], '#6cbf4a'); ov += ptxt(92, 210, 'nam!', { size: 11, fill: '#7fcf5f', anchor: 'middle' });
  return pixScene(P, ov) + hud('pixel', {
    kicker: 'TEHTÄVÄ 2', title: 'Kurkkuryöstö', obj: 'Kerää vihannekset laatikosta. Pulla nukkuu tiellä.',
    portrait: pixPortrait('chico'),
    meters: [{ label: 'MAHA', value: 0.66, color: '#ff9d3c', note: 'Älä ahmi!' }],
    action: 'POMOTA', papana: '×4', joy: [-16, -10],
  });
}

// =====================================================================
// Reward: into a kid's lap for some petting.
// =====================================================================
function rewardScreen(name = 'toto', title = 'Kultainen porkkana', obj = 'Toto löysi kultaisen porkkanan.') {
  const P = new Pix(120, 247, '#3d8560');
  let ov = '';
  // sofa back + cushions behind the kid
  P.rect(0, 0, 120, 247, '#47956c');
  for (let y = 6; y < 247; y += 12) P.rect(0, y, 120, 1, '#3d8560');
  P.rect(0, 0, 10, 247, '#2f6b4f'); P.rect(110, 0, 10, 247, '#2f6b4f');
  // the kid, seen from the front, cropped at the chest: striped shirt, jeans lap
  P.rect(24, 0, 72, 118, '#e9c46a');
  for (let y = 4; y < 118; y += 8) P.rect(24, y, 72, 3, '#d9584a');
  P.rect(24, 0, 2, 118, '#c9952a'); P.rect(94, 0, 2, 118, '#c9952a');
  // arms: sleeves down the sides
  P.rect(10, 20, 15, 80, '#e9c46a'); P.rect(95, 20, 15, 62, '#e9c46a');
  for (let y = 24; y < 100; y += 8) { P.rect(10, y, 15, 3, '#d9584a'); if (y < 82) P.rect(95, y, 15, 3, '#d9584a'); }
  // lap (thighs, foreshortened) and lower legs
  P.rect(12, 112, 96, 30, '#3f6fb5'); P.rect(12, 112, 96, 3, '#5585cc'); P.rect(59, 112, 2, 30, '#2f5590');
  P.ellipse(30, 141, 18, 4, '#3f6fb5'); P.ellipse(90, 141, 18, 4, '#3f6fb5');
  P.rect(16, 142, 34, 105, '#35619f'); P.rect(70, 142, 34, 105, '#35619f'); P.rect(16, 142, 3, 105, '#4a7cc0'); P.rect(70, 142, 3, 105, '#4a7cc0');
  P.rect(50, 142, 20, 105, '#2f6b4f');
  P.rect(24, 110, 72, 3, '#2f5590'); P.rect(57, 109, 6, 5, '#c9952a');
  // left hand resting on the lap
  P.ellipse(24, 112, 8, 5, '#e8b48c'); P.rect(18, 113, 12, 2, '#c98f66'); P.rect(10, 100, 15, 8, '#e9c46a');
  // the guinea pig on the lap
  const pb = P.feet(sp(pigSide(name), 46), 58, 126);
  // right hand petting its back
  P.rect(95, 82, 15, 10, '#e9c46a'); P.ellipse(96, 94, 9, 6, '#e8b48c');
  [[72, 92], [74, 96], [76, 100]].forEach(([x, y]) => { P.rect(x, y, 16, 3, '#e8b48c'); P.rect(x, y + 2, 16, 1, '#c98f66'); });
  [[84, 84], [90, 82], [96, 84]].forEach(([x, y]) => P.rect(x, y, 3, 1, '#ffffff'));
  // hearts
  pHeart(P, 30, 66); pHeart(P, 46, 52, '#ff8fb1'); pHeart(P, 34, 40); pHeart(P, 84, 62, '#ff8fb1');
  ov += ptxt(104, 80, 'rapsu', { size: 12, fill: '#ffffff', anchor: 'middle' });
  ov += ptxt(100, 73, 'rapsu', { size: 12, fill: '#ffffff', anchor: 'middle' });
  ov += ptxt(32, pb.y + 4, 'puur...', { size: 13, fill: '#fff5b0', anchor: 'middle' });
  return pixScene(P, ov) + `<div class="hud hud-pixel">
    <div class="mission reward-top"><div class="m-kicker">TEHTÄVÄ SUORITETTU!</div><div class="m-title">${title}</div><div class="m-obj">${obj}</div></div>
    <div class="reward-box">
      <div class="rw-hearts">${hearts(3, 34)}</div>
      <div class="rw-title">Pääsit syliin!</div>
      <div class="rw-list"><span>♥ Sylissä</span><span>♥ Rapsutuksia</span><span>♥ Herkkupala</span></div>
      <div class="sel-btn">Seuraava tehtävä ▸</div>
    </div>
  </div>`;
}
