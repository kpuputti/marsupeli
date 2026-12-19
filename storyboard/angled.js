// Marsupeli storyboard v3: the chosen camera (angled top-down pixel art),
// mission list, reward screen and more gameplay scenes.

const MISSIONS = [
  { t: 'Heinävarkaus', en: 'Hay heist', pig: 'taco', pets: 'Tikva, Pulla', room: 'Olohuone', hat: 'pipo', opens: 'Keittiö', fi: 'Hae heinät ikkunan alta.', desc: 'Sneak to the hay bale under the window. Tikva guards it, but stops to sniff any papana you drop.' },
  { t: 'Kurkkuryöstö', en: 'Cucumber heist', pig: 'chico', pets: 'Pulla', room: 'Keittiö', hat: 'kokki', opens: 'Lastenhuone', fi: 'Kerää vihannekset keittiön laatikosta.', desc: 'Get the vegetables from the crate. Pulla naps in the way and won’t budge, so POMOTA her aside. Don’t snack too much on the way!' },
  { t: 'Kultainen porkkana', en: 'The golden carrot', pig: 'toto', pets: 'Pilli', room: 'Lastenhuone', hat: 'merirosvo', opens: 'Sohvan alus', fi: 'Hae kultainen porkkana lastenhuoneesta.', desc: 'Toto’s treasure hunt in the kids’ room. Grab the golden carrot from the book pile, then run, because Pilli sends a yarn ball rolling after you.' },
  { t: 'Sohvan alla', en: 'Under the sofa', pig: 'toto', pets: 'Taika', room: 'Sohvan alus', hat: 'lippis', opens: 'Eteinen', fi: 'Etsi kolikko ja sukka pölypallojen seasta.', desc: 'Find lost things among the dust bunnies. Taika pokes her nose in, but one VINGU! and she backs off.' },
  { t: 'Ovikello soi!', en: 'Doorbell!', pig: 'taco', pets: 'Tikva', room: 'Eteinen', hat: 'synttari', opens: 'Makuuhuone', fi: 'Vieraita tulossa! Piiloudu ennen kuin ovi aukeaa.', desc: 'Guests are coming! Find a hiding spot within 10 seconds. Careful: your papanat show where you went.' },
  { t: 'Pillin leikkitunti', en: 'Pilli’s playtime', pig: 'any', pets: 'Pilli, Pulla', room: 'Makuuhuone', hat: 'seppele', opens: 'Piha', fi: 'Johdata Pilli lankakerän luo.', desc: 'Playful Pilli chases anything that moves. Lead her to the yarn ball so she leaves you alone. Pulla sleeps on the bed through it all.' },
  { t: 'Voikukkajahti', en: 'Dandelion hunt', pig: 'chico', pets: 'Taika', room: 'Piha', hat: 'kruunu', opens: 'Koko talo', fi: 'Kerää 5 voikukkaa pihalta, mutta älä ahmi.', desc: 'Collect five dandelions in the garden while Taika suns herself. Every one you eat fills the stomach meter, so carry them home instead.' },
  { t: 'Kotiin ennen lapsia', en: 'Home before the kids', pig: 'all', pets: 'Kaikki', room: 'Koko talo', hat: 'tonttu', opens: 'Sauna', fi: 'Kaikki kolme häkkiin ennen kuin lapset tulevat!', desc: 'Finale: switch between all three guinea pigs and get everyone back to the cage before the kids get home from school. Tikva helps by herding. Reward: lap time for all three.' },
];
// hat-only pixel icon
function hatIcon(key, size) {
  const fig = shiftFig({ w: 210, h: 140, sil: [], base: 'w', patches: [], under: [], feats: HATS[key].prims() }, 16);
  const cells = pixelCells(fig, PAL.pixel, 30);
  let x0 = 99, y0 = 99, x1 = 0, y1 = 0, r = '';
  cells.forEach((row, j) => row.forEach((c, i) => { if (c) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); r += `<rect x="${i}" y="${j}" width="1.02" height="1.02" fill="${c}"/>`; } }));
  // fit the viewBox to the hat, padded to a 9:5 box
  let w = x1 - x0 + 2, h = y1 - y0 + 2;
  if (w / h < 1.8) w = h * 1.8; else h = w / 1.8;
  const cx = (x0 + x1 + 1) / 2, cy = (y0 + y1 + 1) / 2;
  return `<svg class="hat-ic" viewBox="${cx - w / 2} ${cy - h / 2} ${w} ${h}" ${size ? `style="width:${size}px;height:${(size * 10) / 18}px"` : ''} shape-rendering="crispEdges">${r}</svg>`;
}

// ---------- hat wardrobe ----------
function wardrobeScreen() {
  const order = ['fedora', ...MISSIONS.map((m) => m.hat), 'kulta'];
  const open = ['fedora', 'pipo', 'kokki'];
  const slots = order.map((k, i) => {
    const on = k === 'kokki', got = open.includes(k);
    const hint = k === 'fedora' ? '' : k === 'kulta' ? '24♥' : `T${i}`;
    return `<div class="hs${on ? ' on' : ''}${got ? '' : ' locked'}">${got ? hatIcon(k) : `<b>?</b><small>${hint}</small>`}</div>`;
  }).join('');
  const tabs = PIGS.map((n) => `<div class="tab${n === 'chico' ? ' on' : ''}">${CAST[n].name}</div>`).join('');
  return `<div class="select sel-pixel wardrobe">
    <div class="sel-logo">HATTUKAAPPI</div>
    <div class="sel-title">Kuka pukeutuu?</div>
    <div class="tabs">${tabs}</div>
    <div class="preview">${svgOf(renderPixel(pigSide('chico', { hat: 'kokki' }), PAL.pixel, 40))}<span class="spk s1">+</span><span class="spk s2">+</span></div>
    <div class="hatname"><b>${HATS.kokki.fi}</b><small>Kurkkuryöstö · tehtävä 2</small></div>
    <div class="hatgrid">${slots}</div>
    <div class="hatnote">Kaikki 24 ${pixHeart('#ff5d8f', 12)} = Kultainen hattu</div>
    <div class="sel-btn">Valmis ▸</div>
  </div>`;
}

// ---------- house map ----------
function houseMapScreen() {
  const P = new Pix(120, 247, '#1b1630');
  let ov = '';
  for (let y = 0; y < 247; y += 6) for (let x = (y / 6) % 2 ? 3 : 0; x < 120; x += 6) P.set(x, y, '#2a2350');
  const W = '#0b0a14';
  const room = (x, y, w, h, open, floor, seam) => {
    P.rect(x, y, w, h, W);
    if (open) { P.rect(x + 2, y + 2, w - 4, h - 4, floor); for (let j = y + 6; j < y + h - 2; j += 5) P.rect(x + 2, j, w - 4, 1, seam); }
    else { P.rect(x + 2, y + 2, w - 4, h - 4, '#2a2350'); for (let j = y + 2; j < y + h - 2; j += 2) for (let i = x + 2 + (j % 4 ? 1 : 0); i < x + w - 2; i += 2) P.set(i, j, '#241e45'); }
  };
  const lock = (cx, cy) => { P.rect(cx - 3, cy - 5, 6, 3, '#8a74b3'); P.rect(cx - 2, cy - 4, 4, 2, '#2a2350'); P.rect(cx - 4, cy - 2, 8, 6, '#8a74b3'); P.set(cx, cy, '#2a2350'); P.set(cx, cy + 1, '#2a2350'); };
  const door = (x, y, w, h) => P.rect(x, y, w, h, '#c99a63');
  // rooms
  room(4, 46, 54, 46, false); lock(31, 66); ov += ptxt(31, 84, 'Makuuhuone', { size: 10, fill: '#8a74b3', anchor: 'middle' });
  room(56, 46, 60, 46, true, '#7d9fd6', '#6c8cc2');
  room(4, 90, 68, 58, true, '#d4a66d', '#c99a63');
  room(70, 90, 46, 58, true, '#efe3c8', '#d9c79f');
  room(4, 146, 50, 30, false); lock(29, 158); ov += ptxt(29, 172, 'Eteinen', { size: 10, fill: '#8a74b3', anchor: 'middle' });
  room(52, 146, 64, 30, false); lock(84, 158); ov += ptxt(84, 172, 'Sauna', { size: 10, fill: '#8a74b3', anchor: 'middle' });
  // garden
  P.rect(4, 176, 112, 30, '#2f6b3a'); for (let y = 178; y < 204; y += 4) for (let x = 6 + (y % 8 ? 2 : 0); x < 114; x += 4) P.set(x, y, '#244f2c');
  P.rect(4, 176, 112, 2, W); lock(60, 190); ov += ptxt(60, 203, 'Piha', { size: 10, fill: '#8fd16f', anchor: 'middle' });
  // doors between open rooms
  door(30, 90, 10, 2); door(84, 90, 10, 2); door(70, 112, 2, 12); door(56, 60, 2, 12);
  // furniture hints in the open rooms
  P.rect(60, 50, 16, 20, '#d9584a'); P.rect(60, 50, 16, 4, '#f1ece2'); P.rect(98, 78, 14, 10, '#e9b949');
  P.rect(10, 96, 30, 9, '#3d6b4f'); P.rect(10, 96, 30, 3, '#4f8a63'); P.ellipse(30, 126, 15, 7, '#4f78b8'); P.rect(48, 96, 10, 8, '#e9c46a');
  P.rect(72, 92, 42, 7, '#4f9a7a'); P.rect(102, 92, 12, 18, '#d6d0e6');
  // the secret: under the sofa, dotted
  for (let x = 10; x < 40; x += 3) P.set(x, 106, '#ffe14d');
  ov += ptxt(25, 112, '?', { size: 12, fill: '#ffe14d', anchor: 'middle' });
  // labels + mission markers
  ov += ptxt(86, 62, 'Lastenhuone', { size: 10, fill: '#ffffff', anchor: 'middle' });
  ov += ptxt(38, 142, 'Olohuone', { size: 10, fill: '#ffffff', anchor: 'middle' });
  ov += ptxt(93, 142, 'Keittiö', { size: 10, fill: '#ffffff', anchor: 'middle' });
  pHeart(P, 52, 132); pHeart(P, 98, 120); pHeart(P, 106, 120, '#3a3358');
  // current mission: Toto in the kids' room
  P.feet(sp(pigSide('toto'), 14), 86, 86);
  ov += ptxt(96, 74, '!', { size: 16, fill: '#ffe14d' });
  // cage
  P.rect(58, 128, 10, 8, '#8a8499'); for (let x = 59; x < 68; x += 2) P.rect(x, 128, 1, 8, '#d6d0e6'); P.rect(58, 134, 10, 2, '#f4d58d');
  ov += ptxt(63, 126, 'häkki', { size: 9, fill: '#c9bfff', anchor: 'middle' });
  return pixScene(P, ov) + `<div class="hud hud-pixel">
    <div class="mission"><div class="m-kicker">TALO</div><div class="m-title">3 / 8 aluetta auki</div><div class="m-obj">Jokainen tehtävä avaa uuden huoneen.</div></div>
    <div class="map-btn sel-btn">Tehtävä 3 ▸</div>
  </div>`;
}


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

function pixSofa() {
  const g = ['.GGGGGGGGG.', 'GgggggggggG', 'GgggggggggG', 'GGLLLLLLLGG', 'GGLLLLLLLGG', 'GGGGGGGGGGG', '.d.......d.'];
  const c = { G: '#3d6b4f', g: '#4f8a63', L: '#5fa077', d: '#5b3519' };
  let r = '';
  g.forEach((row, y) => [...row].forEach((ch, x) => { if (c[ch]) r += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${c[ch]}"/>`; }));
  return `<svg viewBox="-1 -1 13 9" width="40" height="28" shape-rendering="crispEdges">${r}<rect x="4" y="6" width="3" height="1" fill="#ffe14d"/></svg>`;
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
      <div class="rw-unlocks"><div class="ul">${hatIcon('merirosvo', 40)}<span><small>UUSI HATTU</small>${HATS.merirosvo.fi}</span></div><div class="ul">${pixSofa()}<span><small>UUSI ALUE</small>Sohvan alus</span></div></div>
      <div class="sel-btn">Seuraava tehtävä ▸</div>
    </div>
  </div>`;
}

// =====================================================================
// Mission 7, garden: Taika licks Chico, whose stomach already aches.
// =====================================================================
function sceneGardenLick() {
  const P = new Pix(120, 247, '#1b1630');
  let ov = '';
  // house wall with the back door and steps
  P.rect(0, 58, 120, 44, '#c9b48f'); for (let y = 62; y < 102; y += 6) P.rect(0, y, 120, 1, '#b39d77');
  P.rect(0, 56, 120, 3, '#8f5d34');
  P.rect(50, 64, 22, 38, '#8f5d34'); P.rect(52, 66, 18, 36, '#4f9a7a'); P.rect(66, 82, 2, 3, '#e9c46a');
  P.rect(46, 102, 30, 4, '#a8a2b8'); P.rect(44, 106, 34, 4, '#8a8499');
  P.rect(10, 68, 26, 18, '#e9e1f7'); P.rect(12, 70, 22, 14, '#7fc8f0'); P.rect(22, 70, 2, 14, '#e9e1f7');
  P.rect(86, 68, 26, 18, '#e9e1f7'); P.rect(88, 70, 22, 14, '#7fc8f0'); P.rect(98, 70, 2, 14, '#e9e1f7');
  // lawn
  for (let y = 102; y < 247; y += 4) for (let x = 0; x < 120; x += 4) P.rect(x, y, 4, 4, ((x + y) / 4) % 2 ? '#6cbf4a' : '#62b244');
  for (let i = 0; i < 70; i++) { const x = (i * 37) % 118, y = 110 + ((i * 53) % 130); P.set(x, y, '#4f9a3c'); P.set(x + 1, y - 1, '#4f9a3c'); }
  P.rect(44, 106, 34, 4, '#8a8499');
  // fence on the sides
  [0, 112].forEach((fx) => { for (let y = 104; y < 247; y += 10) { P.rect(fx + 2, y, 4, 9, '#f1ece2'); P.set(fx + 3, y, '#d8d1c4'); } P.rect(fx, 110, 8, 2, '#d8d1c4'); });
  // flower bed + dandelions to collect
  P.ellipse(96, 128, 12, 6, '#7a4e33'); [[90, 126, '#d9584a'], [96, 124, '#ffffff'], [102, 127, '#d96bb0']].forEach(([x, y, c]) => { P.rect(x, y, 2, 2, c); P.set(x, y + 2, '#4f9a3c'); });
  const dand = (x, y) => { P.rect(x, y + 2, 1, 4, '#3f7f2f'); P.set(x - 1, y + 4, '#4f9a3c'); P.ellipse(x, y, 2.5, 2.5, '#ffd23f'); P.set(x, y, '#e0a920'); };
  [[22, 134], [96, 196], [58, 198]].forEach(([x, y]) => { dand(x, y); spark(P, x + 5, y - 4, '#fff5b0'); });
  // carried home: two dandelions by the door
  P.rect(56, 112, 12, 5, '#c49a6c'); P.ellipse(59, 111, 2, 2, '#ffd23f'); P.ellipse(64, 111, 2, 2, '#ffd23f');
  ov += ptxt(62, 124, 'kotipesä', { size: 10, fill: '#ffffff', anchor: 'middle' });
  // Chico: stomach ache, papanat popping out by themselves
  const cb = P.feet(sp(pigSide('chico'), 21, true), 78, 172);
  [[94, 170], [99, 166], [104, 171]].forEach(([x, y]) => pel(P, x, y));
  ov += ptxt(102, 162, 'plop', { size: 10, fill: '#ffffff', anchor: 'middle' });
  ov += ptxt(78, cb.y - 2, 'murr murr', { size: 11, fill: '#ff9d3c', anchor: 'middle' });
  // Taika: big friendly lick
  const tb = P.feet(sp(taikaSide(), 40), 34, 182);
  P.rect(tb.x + tb.w - 2, tb.y + Math.round(tb.h * 0.62), 6, 3, '#ff8fb1'); P.rect(tb.x + tb.w + 3, tb.y + Math.round(tb.h * 0.62) - 1, 3, 3, '#ff8fb1');
  // drops on Chico
  [[72, 154], [85, 152], [68, 162], [90, 160]].forEach(([x, y]) => { P.set(x, y, '#ffffff'); P.rect(x - 1, y + 1, 3, 2, '#7fe0ff'); });
  ov += ptxt(40, 146, 'SLURP!', { size: 15, fill: '#ff8fb1', anchor: 'middle' });
  ov += ptxt(30, 192, 'Taika', { size: 11, fill: '#c9bfff', anchor: 'middle' });
  return pixScene(P, ov) + hud('pixel', {
    kicker: 'TEHTÄVÄ 7', title: 'Voikukkajahti', obj: 'Vie 5 voikukkaa kotipesään. Älä syö niitä!',
    progress: '<span class="it got">✿</span><span class="it got">✿</span><span class="it">✿</span><span class="it">✿</span><span class="it">✿</span>',
    portrait: pixPortrait('chico'),
    meters: [{ label: 'MAHA', value: 0.9, color: '#ff5d5d', note: 'Mahakipu!' }, { label: 'TILA', kind: 'text', text: 'MÄRKÄ · hidas 3 s' }],
    action: 'POMOTA', papana: 'auto', joy: [8, -14],
  });
}

// =====================================================================
// Mission 8, finale: switch pigs; Tikva herds Taco toward the cage.
// =====================================================================
function sceneFinaleHerd() {
  const P = new Pix(120, 247, '#1b1630');
  let ov = '';
  aWall(P, '#8a74b3', '#9682be', '#b8a6dc', '#5c4a7d');
  // clock on the wall: almost four
  P.ellipse(30, 80, 9, 9, '#f1ece2'); P.ellipse(30, 80, 8, 8, '#ffffff'); P.line([30, 80], [30, 74], '#1b1630'); P.line([30, 80], [35, 82], '#d9584a');
  // front door with window: kids are coming
  P.rect(84, 66, 24, 37, '#8f5d34'); P.rect(86, 68, 20, 35, '#a8754f'); P.rect(90, 72, 12, 8, '#7fc8f0'); P.rect(102, 86, 2, 3, '#e9c46a');
  [[93, 74], [97, 75]].forEach(([x, y]) => P.rect(x, y, 2, 4, '#3a3358'));
  ov += ptxt(96, 112, 'lapset tulossa!', { size: 10, fill: '#ffe14d', anchor: 'middle' });
  aPlanks(P, '#c99a63', '#d4a66d', '#a87a48');
  aSides(P, '#5c4a7d');
  // the cage (goal) with Toto already inside
  P.rect(6, 106, 40, 24, '#e9e1f7'); P.rect(7, 107, 38, 22, '#f4d58d'); for (let y = 108; y < 128; y += 4) for (let x = 8; x < 44; x += 6) P.rect(x, y, 2, 1, '#e9b949');
  P.feet(sp(pigSide('toto'), 16), 20, 126);
  for (let x = 6; x < 46; x += 3) P.rect(x, 100, 1, 30, '#b8b2c8'); P.rect(6, 100, 40, 2, '#8a8499'); P.rect(6, 128, 40, 3, '#8a8499');
  P.rect(46, 112, 8, 2, '#ffe14d'); spark(P, 50, 106);
  ov += ptxt(26, 140, 'häkki 1/3', { size: 11, fill: '#ffe14d', anchor: 'middle' });
  // Chico waiting on the rug, not selected
  P.ellipse(84, 140, 28, 10, '#d9584a'); P.ellipse(84, 140, 24, 8, '#e9796a');
  P.feet(sp(pigSide('chico'), 18, true), 92, 143);
  ov += ptxt(92, 152, 'odottaa', { size: 10, fill: '#ffffff', anchor: 'middle' });
  // Taco, being herded by Tikva in a dotted arc toward the cage
  const tb = P.feet(sp(pigSide('taco'), 20, true), 50, 178);
  for (let a = 0.1; a < 3.0; a += 0.22) P.rect(Math.round(54 + Math.cos(a) * 32), Math.round(186 - Math.sin(a) * 20), 2, 1, '#ffffff');
  P.poly([[20, 184], [24, 176], [28, 184]], '#ffffff');
  P.line([42, 166], [34, 146], '#ffe14d'); P.poly([[30, 148], [33, 140], [37, 147]], '#ffe14d');
  P.feet(sp(tikvaSide(), 30, true), 94, 190);
  ov += ptxt(94, 199, 'Tikva paimentaa!', { size: 11, fill: '#7fe0ff', anchor: 'middle' });
  return pixScene(P, ov) + hud('pixel', {
    kicker: 'TEHTÄVÄ 8 · FINAALI', title: 'Kotiin ennen lapsia', obj: 'Kaikki kolme häkkiin! Vaihda marsua napista.',
    portrait: pixPortrait('taco'),
    meters: [{ label: 'AIKA', value: 0.35, color: '#7fe0ff', note: '0:42' }, { label: 'VAIHDA', kind: 'text', text: 'Toto ✓ · Chico · <b>Taco</b>' }],
    action: 'PIILOUDU', papana: '∞', joy: [-10, -16],
  });
}
