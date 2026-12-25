// Puipulat storyboard v4 proposal: Luku 2 (chapter 2). Eight more missions,
// two new pets (Simo and Toopertti), eight new places, and a character screen.

const MISSIONS2 = [
  { t: 'Kuka koputtaa?', en: 'Who’s knocking?', pig: 'toto', pets: 'Toopertti, Pilli', room: 'Lasikuisti', hat: 'tintti', opens: 'Työhuone', diff: 2, teach: 'Toopertti’s knocks',
    fi: 'Kerää 4 siementä. Pilli vahtii, Toopertti koputtaa.',
    desc: 'Sunflower seeds spilled from the bird-food bag. Pilli guards the veranda, but each time Toopertti knocks on a window she leaps to the glass. Grab seeds while she’s busy. Toto’s VINGU! calls Toopertti to the nearest window.' },
  { t: 'Nuuskija', en: 'The sniffer', pig: 'taco', pets: 'Simo, Pulla', room: 'Työhuone', hat: 'etsiva', opens: 'Kylpyhuone', diff: 2, teach: 'Simo stops you',
    fi: 'Hae heinäkuutiot pöydän alta. Simo haluaa tutustua!',
    desc: 'Simo is visiting and wants to sniff everyone. A sniff stops you for two seconds. Lead him to Pulla: she hisses, and shy Simo hides under the desk for a while. Hiding in a box makes him lose interest.' },
  { t: 'Liukas lattia', en: 'Slippery floor', pig: 'chico', pets: 'Taika, Simo', room: 'Kylpyhuone', hat: 'suihku', opens: 'Ullakko', diff: 3, teach: 'Sliding on wet tiles',
    fi: 'Vie 3 kurkkuviipaletta pyykkikoriin. Lattia on liukas!',
    desc: 'Cucumber slices from someone’s face mask lie by the bathtub. The wet tiles are slippery: you keep sliding after you let go. Bath mats give grip. Taika guards the tub and Simo comes sniffing. Eating a slice fills MAHA.' },
  { t: 'Ullakon aarre', en: 'Attic treasure', pig: 'any', pets: 'Pilli, Simo', room: 'Ullakko', hat: 'otsalamppu', opens: 'Etupiha', diff: 3, teach: 'Darkness and ambushes',
    fi: 'Etsi 3 joulukoristetta pimeältä ullakolta.',
    desc: 'The Christmas decorations are somewhere in the dark attic. You only see a small circle around you and the moonlight from the roof window. Pilli hides in boxes and pounces out. Simo follows your trail, sniffing.' },
  { t: 'Lumiukon nenä', en: 'The snowman’s nose', pig: 'toto', pets: 'Toopertti, Taika', room: 'Etupiha', hat: 'karvalakki', opens: 'Autotalli', diff: 4, teach: 'Snow and a race',
    fi: 'Hae lumiukon porkkananenä ennen Tooperttia!',
    desc: 'Deep snow is slow, trodden paths are fast, and your own tracks become new paths. Toopertti pecks at the carrot nose between trips to the feeder, so be quick. Taika bounds around in the snow and bumps you back down the slope.' },
  { t: 'Autotallin sokkelo', en: 'Garage maze', pig: 'taco', pets: 'Tikva, Taika, Simo', room: 'Autotalli', hat: 'kypara', opens: 'Kellari', diff: 4, teach: 'Using pets against each other',
    fi: 'Hae heinäsäkki sokkelon toiselta puolelta.',
    desc: 'Boxes, bikes and the car make a maze, and all three dogs are in it. Simo is the key: when he goes to sniff Tikva or Taika, both dogs stop to sniff each other. Papanat for Tikva, hiding for Taika. There and back again.' },
  { t: 'Kellarin porkkanat', en: 'Cellar carrots', pig: 'chico', pets: 'Tikva, Toopertti, Pulla', room: 'Kellari', hat: 'porkkana', opens: 'Joulutalo', diff: 4, teach: 'Holding still, timing',
    fi: 'Nyhdä 5 porkkanaa hiekasta. Älä syö niitä!',
    desc: 'Winter carrots are stored in sand. Pulling one out takes two seconds of standing still, so time it: Tikva patrols, and only Toopertti’s knocks on the little cellar window make her look away. Pulla sleeps on the warm pipes.' },
  { t: 'Jouluaamu', en: 'Christmas morning', pig: 'all', pets: 'Kaikki', room: 'Joulutalo', hat: 'poro', opens: 'Joulu jää taloon', diff: 5, teach: 'Everything',
    fi: 'Kolme lahjaa kuusen alle ennen kuin lapset heräävät!',
    desc: 'Finale. Each guinea pig carries its own present under the Christmas tree. Toopertti got in through the window and flies around the house, and every pet chases him: a distraction and chaos at once. Switch with VAIHDA. 3:00.' },
];

// Character screen facts. met = the mission where you first meet them.
const CHARS = [
  { id: 'toto', name: 'Tortilla “Toto”', sp: 'Marsu', tag: 'Äänekäs seikkailija', met: 0,
    luonne: 'Rohkea ja kova äänisin. Menee aina ensimmäisenä.', peli: 'VINGU! harhauttaa koirat, mutta innostaa Pillin.', vinkki: 'Nopein marsu. Varo MELU-mittaria.' },
  { id: 'chico', name: 'Chico', sp: 'Marsu', tag: 'Hiljainen pomo', met: 0,
    luonne: 'Pomottaa sanomatta sanaakaan. Rakastaa ruokaa.', peli: 'POMOTA siirtää muut tieltä, Pullankin.', vinkki: 'Vie ruoka kotiin, älä ahmi.' },
  { id: 'taco', name: 'Taco', sp: 'Marsu', tag: 'Ujo piilottelija', met: 0,
    luonne: 'Ujo ja varovainen. Papanoita riittää aina.', peli: 'PIILOUDU varjoon, laatikkoon tai sohvan alle.', vinkki: 'Papanat houkuttelevat koirat, mutta näyttävät reittisi.' },
  { id: 'tikva', name: 'Tikva', sp: 'Lapinkoira', tag: 'Paimen', met: 1,
    luonne: 'Tarkka ja ahkera. Haluaa kaikki marsut häkkiin.', peli: 'Paimentaa sinut takaisin häkille.', vinkki: 'Pudota PAPANA: nuuh nuuh!' },
  { id: 'pulla', name: 'Pulla', sp: 'Kissa', tag: 'Unikeko', met: 1,
    luonne: 'Pörröinen ja laiska. Nukkuu aina tiellä.', peli: 'Ei liiku mihinkään. Sähisee Simolle.', vinkki: 'Kierrä tai POMOTA.' },
  { id: 'pilli', name: 'Pilli', sp: 'Kissa', tag: 'Leikkijä', met: 3,
    luonne: 'Leikkisä ja nopea. Jahtaa kaikkea, mikä liikkuu.', peli: 'Jahtaa, läpsii ja vierittää leluja.', vinkki: 'Lankakerä pitää hänet kiireisenä.' },
  { id: 'taika', name: 'Taika', sp: 'Kultainennoutaja', tag: 'Nuolija', met: 4,
    luonne: 'Iso, valkoinen ja ihan liian ystävällinen.', peli: 'Nuolee: MÄRKÄ hidastaa 3 sekuntia.', vinkki: 'Yksi VINGU! ja hän perääntyy.' },
  { id: 'toopertti', name: 'Toopertti', sp: 'Sinitiainen', tag: 'Koputtaja', met: 9, isNew: true,
    luonne: 'Utelias pikkulintu. Haluaa kovasti sisään.', peli: 'Koputtaa ikkunaan: kop kop kop! Kaikki lemmikit ryntäävät katsomaan.', vinkki: 'Koputus on tilaisuutesi. VINGU! kutsuu hänet lähimpään ikkunaan.' },
  { id: 'simo', name: 'Simo', sp: 'Brasilianterrieri', tag: 'Ujo nuuskija', met: 10, isNew: true,
    luonne: 'Utelias mutta ujo. Käy nuuskimassa ihan kaikki.', peli: 'Nuuskaisu pysäyttää sinut 2 sekunniksi. Nuuskii myös muita lemmikkejä.', vinkki: 'Vie hänet toisen lemmikin luo. Kova ääni tai Pullan sähinä ajaa hänet piiloon.' },
];

// pixel art for each character, sized so they read at the same scale
function charArt(id, opts = {}) {
  if (PIGS.includes(id)) return { fig: pigSide(id), cols: 30 };
  return {
    tikva: { fig: tikvaSide(), cols: 30 }, taika: { fig: taikaSide(), cols: 34 }, pulla: { fig: pullaLying(), cols: 28 },
    pilli: { fig: pilliSitting(), cols: 18 }, simo: { fig: simoSide(opts), cols: 26 }, toopertti: { fig: tooperttiSide(opts), cols: 14 },
  }[id];
}
function cellsSvg(cells, { w, dark = null } = {}) {
  let r = '';
  cells.forEach((row, j) => {
    let i = 0;
    while (i < row.length) { const c = row[i]; let k = i; while (k + 1 < row.length && row[k + 1] === c) k++; if (c) r += `<rect x="${i}" y="${j}" width="${k - i + 1}" height="1" fill="${dark || c}"/>`; i = k + 1; }
  });
  const W = cells[0].length, H = cells.length;
  return `<svg viewBox="0 0 ${W} ${H}" width="${w || W * 3}" height="${((w || W * 3) * H) / W}" shape-rendering="crispEdges" style="image-rendering:pixelated">${r}</svg>`;
}
function charSvg(id, scale = 2.7, dark = null, opts = {}) {
  const a = charArt(id, opts);
  const cells = pixelCells(a.fig, PAL.pixel, a.cols);
  return cellsSvg(cells, { w: Math.round(cells[0].length * scale), dark });
}
const pips5 = (n) => '●'.repeat(n) + '○'.repeat(5 - n);

// ---------- character screen: grid ----------
function charactersScreen() {
  const metUpTo = 9; // the kid has just finished mission 9
  const card = (c) => {
    const got = c.met <= metUpTo;
    return `<div class="chc${got ? '' : ' locked'}${got && c.isNew ? ' new' : ''}${c.id === 'toopertti' ? ' on' : ''}">
      <div class="cha">${charSvg(c.id, c.id === 'toopertti' ? 4 : 2.5, got ? null : '#3e3158')}</div>
      <b>${got ? c.name.replace(/ “.*”/, '') : '? ? ?'}</b><small>${got ? c.sp : `Tehtävä ${c.met}`}</small></div>`;
  };
  return `<div class="select sel-pixel chars">
    <div class="sel-logo">HAHMOT</div>
    <div class="sel-title">${CHARS.filter((c) => c.met <= metUpTo).length} / ${CHARS.length} tavattu</div>
    <div class="chsec">MARSUT</div>
    <div class="chgrid">${CHARS.slice(0, 3).map(card).join('')}</div>
    <div class="chsec">LEMMIKIT JA VIERAAT</div>
    <div class="chgrid">${CHARS.slice(3).map(card).join('')}</div>
    <div class="sel-btn">Takaisin ▸</div>
  </div>`;
}

// ---------- character screen: one character ----------
function characterDetail(id = 'simo') {
  const i = CHARS.findIndex((c) => c.id === id), c = CHARS[i];
  const prev = CHARS[(i + CHARS.length - 1) % CHARS.length], next = CHARS[(i + 1) % CHARS.length];
  const m = c.met > 8 ? MISSIONS2[c.met - 9] : c.met > 0 ? MISSIONS[c.met - 1] : null;
  return `<div class="select sel-pixel chd">
    <div class="sel-logo">HAHMOT</div>
    <div class="preview">${charSvg(id, 7)}<span class="spk s1">nuuh</span></div>
    <div class="hatname"><b>${c.name}</b><small>${c.sp} · ${c.tag}</small></div>
    <dl class="chdl">
      <dt>LUONNE</dt><dd>${c.luonne}</dd>
      <dt>PELISSÄ</dt><dd>${c.peli}</dd>
      <dt>NÄIN PÄRJÄÄT</dt><dd>${c.vinkki}</dd>
      ${m ? `<dt>TAVATTU</dt><dd>Tehtävä ${c.met} · ${m.t}</dd>` : ''}
    </dl>
    <div class="chnav"><span>◀ ${prev.name.replace(/ “.*”/, '')}</span><span>${i + 1} / ${CHARS.length}</span><span>${next.name.replace(/ “.*”/, '')} ▶</span></div>
    <div class="sel-btn">Takaisin ▸</div>
  </div>`;
}

// ---------- mission list with chapters ----------
function missionListScreen2() {
  const state = [3, 2, -1, 0, 0, 0, 0, 0];
  const rows = MISSIONS2.map((m, i) => {
    const st = state[i] > 0 ? 'done' : state[i] === -1 ? 'now' : 'locked';
    const hide = st === 'locked' && i > 3;
    const icon = m.pig === 'all' ? '<span class="all3">×3</span>' : m.pig === 'any' ? '<span class="all3">?</span>' : pixPortrait(m.pig);
    return `<div class="mrow ${st}"><span class="mn">${i + 9}</span><span class="mi">${hide ? '<span class="all3">?</span>' : icon}</span>
      <span class="mt"><b>${hide ? '? ? ?' : m.t}</b><small>${hide ? 'lukittu' : `${m.pets}`}</small><small class="dif">${pips5(m.diff)}</small></span>
      <span class="mh">${st === 'done' ? hearts(state[i], 13) : st === 'now' ? '<em>UUSI!</em>' : ''}</span></div>`;
  }).join('');
  return `<div class="select sel-pixel mlist">
    <div class="sel-logo">TEHTÄVÄT</div>
    <div class="tabs" style="margin:6px 0 10px"><div class="tab">Luku 1 · Kesä</div><div class="tab on">Luku 2 · Talvi</div></div>
    <div class="mrows">${rows}</div>
    <div class="sel-btn">Pelaa ▸</div>
  </div>`;
}

// ---------- house map v2: attic, cellar, garage and yards ----------
function houseMap2() {
  const P = new Pix(120, 247, '#1b1630');
  let ov = '';
  for (let y = 0; y < 247; y += 6) for (let x = (y / 6) % 2 ? 3 : 0; x < 120; x += 6) P.set(x, y, '#2a2350');
  const W = '#0b0a14';
  const locked = (x, y, w, h) => { P.rect(x + 2, y + 2, w - 4, h - 4, '#2a2350'); for (let j = y + 2; j < y + h - 2; j += 2) for (let i = x + 2 + (j % 4 ? 1 : 0); i < x + w - 2; i += 2) P.set(i, j, '#241e45'); };
  const lock = (cx, cy) => { P.rect(cx - 3, cy - 5, 6, 3, '#8a74b3'); P.rect(cx - 2, cy - 4, 4, 2, '#2a2350'); P.rect(cx - 4, cy - 2, 8, 6, '#8a74b3'); P.set(cx, cy, '#2a2350'); P.set(cx, cy + 1, '#2a2350'); };
  const room = (x, y, w, h, open, floor, seam, name, isNew) => {
    P.rect(x, y, w, h, W);
    if (open) { P.rect(x + 2, y + 2, w - 4, h - 4, floor); for (let j = y + 6; j < y + h - 2; j += 5) P.rect(x + 2, j, w - 4, 1, seam); }
    else { locked(x, y, w, h); lock(x + w / 2, y + h / 2 - 2); }
    ov += ptxt(x + w / 2, y + h - 3, name, { size: 9, fill: open ? '#ffffff' : '#8a74b3', anchor: 'middle' });
    if (isNew) ov += ptxt(x + w - 2, y + 7, 'uusi', { size: 8, fill: '#7fe0ff', anchor: 'end' });
  };
  // roof with the attic inside
  P.poly([[2, 66], [60, 26], [118, 66]], W); P.poly([[8, 64], [60, 30], [112, 64]], '#4a3d66');
  for (let y = 36; y < 64; y += 4) P.rect(60 - (y - 30) * 1.55, y, (y - 30) * 3.1, 1, '#3e3158');
  P.rect(36, 46, 48, 18, W); locked(36, 46, 48, 18); lock(60, 53);
  ov += ptxt(60, 62, 'Ullakko', { size: 9, fill: '#8a74b3', anchor: 'middle' });
  // snow on the roof
  for (let x = 6; x < 114; x++) { const y = 27 + Math.abs(60 - x) * 0.69; P.set(x, Math.round(y), '#eef4fb'); P.set(x, Math.round(y) + 1, '#eef4fb'); }
  // floor 1
  room(4, 64, 40, 30, true, '#9cc7c6', '#86b3b2', 'Makuuhuone');
  room(42, 64, 38, 30, true, '#7d9fd6', '#6c8cc2', 'Lastenhuone');
  room(78, 64, 38, 30, true, '#c4a878', '#b0956a', 'Työhuone', true);
  room(4, 92, 50, 36, true, '#d4a66d', '#c99a63', 'Olohuone');
  room(52, 92, 36, 36, true, '#efe3c8', '#d9c79f', 'Keittiö');
  // glass veranda: window grid
  P.rect(86, 92, 32, 36, W); P.rect(88, 94, 28, 32, '#cfe6ef');
  for (let x = 88; x < 116; x += 7) P.rect(x, 94, 1, 32, '#9cc3d6'); for (let y = 94; y < 126; y += 8) P.rect(88, y, 28, 1, '#9cc3d6');
  ov += ptxt(102, 125, 'Lasikuisti', { size: 9, fill: '#ffffff', anchor: 'middle' }) + ptxt(114, 99, 'uusi', { size: 8, fill: '#7fe0ff', anchor: 'end' });
  room(4, 126, 38, 24, true, '#a8754f', '#966843', 'Eteinen');
  room(40, 126, 38, 24, true, '#bfe3e8', '#a7cfd6', 'Kylpyhuone', true);
  room(76, 126, 40, 24, true, '#e0a273', '#cf9264', 'Sauna');
  // ground and the cellar
  P.rect(0, 150, 120, 20, '#3a2b22'); for (let i = 0; i < 40; i++) P.set((i * 37) % 120, 152 + ((i * 13) % 16), '#4a382c');
  P.rect(28, 152, 64, 16, W); locked(28, 152, 64, 16); lock(60, 158);
  ov += ptxt(60, 166, 'Kellari', { size: 9, fill: '#8a74b3', anchor: 'middle' });
  // outside: garage, front yard (snowman), back garden
  P.rect(0, 170, 120, 54, '#e9f0f8'); for (let i = 0; i < 90; i++) P.set((i * 29) % 120, 172 + ((i * 17) % 50), '#d3dfec');
  P.rect(0, 170, 120, 1, '#b9c8da');
  P.rect(4, 174, 34, 24, W); locked(4, 174, 34, 24); lock(21, 184);
  ov += ptxt(21, 195, 'Autotalli', { size: 9, fill: '#8a74b3', anchor: 'middle' });
  P.rect(40, 174, 76, 24, '#3e3158'); locked(40, 174, 76, 24); lock(78, 184);
  ov += ptxt(78, 195, 'Etupiha', { size: 9, fill: '#8a74b3', anchor: 'middle' });
  // back garden: open, now snowy
  P.rect(4, 200, 112, 22, '#dfe9f3'); for (let x = 4; x < 116; x += 5) P.rect(x, 200, 2, 3, '#f1ece2');
  [[20, 210], [44, 214], [96, 208]].forEach(([x, y]) => { P.ellipse(x, y, 6, 3, '#4f9a3c'); P.ellipse(x, y - 1, 6, 2, '#ffffff'); });
  ov += ptxt(60, 219, 'Piha (talvi)', { size: 9, fill: '#ffffff', anchor: 'middle' });
  // doors
  const door = (x, y, w, h) => P.rect(x, y, w, h, '#c99a63');
  door(20, 92, 10, 2); door(58, 92, 10, 2); door(94, 92, 10, 2); door(52, 104, 2, 10); door(86, 104, 2, 10); door(18, 126, 10, 2); door(54, 126, 10, 2); door(18, 150, 8, 2);
  // furniture hints
  P.rect(10, 96, 26, 7, '#3d6b4f'); P.ellipse(28, 116, 12, 5, '#4f78b8'); P.rect(54, 94, 32, 5, '#4f9a7a');
  P.rect(48, 68, 12, 14, '#d9584a'); P.rect(10, 68, 18, 14, '#f2c14e'); P.rect(96, 68, 18, 6, '#7a4a2a'); P.rect(80, 68, 8, 18, '#5b3519');
  P.rect(44, 130, 20, 8, '#ffffff'); P.rect(45, 131, 18, 6, '#9fd8f5'); P.rect(96, 130, 18, 8, '#c78755');
  // cage
  P.rect(40, 116, 10, 8, '#8a8499'); for (let x = 41; x < 50; x += 2) P.rect(x, 116, 1, 8, '#d6d0e6'); P.rect(40, 122, 10, 2, '#f4d58d');
  // hearts and current mission: Chico in the bathroom
  pHeart(P, 105, 101); pHeart(P, 104, 78, '#ff8fb1');
  P.feet(sp(pigSide('chico'), 14), 70, 144);
  ov += ptxt(76, 137, '!', { size: 16, fill: '#ffe14d' });
  return pixScene(P, ov) + `<div class="hud hud-pixel">
    <div class="mission mini"><div class="m-kicker">TALO · LUKU 2</div><div class="m-title">14 / 19 aluetta auki</div></div>
    <div class="map-btn sel-btn">Tehtävä 11 ▸</div>
  </div>`;
}

// ---------- shared bits ----------
const seed = (P, x, y) => { P.rect(x, y, 3, 2, '#2c2a31'); P.set(x + 1, y, '#e9e1f7'); };
const snowView = (P, x, y, w, h) => {
  P.rect(x, y, w, h, '#bcd7ee'); P.rect(x, y + Math.round(h * 0.62), w, h - Math.round(h * 0.62), '#f4f8fc');
  for (let i = x + 2; i < x + w - 3; i += 9) { const b = y + Math.round(h * 0.66); P.poly([[i, b], [i + 3, b - 9], [i + 6, b]], '#2f5a3e'); P.rect(i + 2, b - 7, 2, 1, '#ffffff'); }
};
const flakes = (P, x0, y0, w, h, n = 14) => { for (let i = 0; i < n; i++) P.set(x0 + ((i * 23) % w), y0 + ((i * 41) % h), '#ffffff'); };

// =====================================================================
// Mission 9, glass veranda: Toopertti knocks, Pilli leaps to the glass.
// =====================================================================
function sceneVerandaKnock() {
  const P = new Pix(120, 247, '#1b1630');
  let ov = '';
  // glass wall: three tall windows onto the snowy yard
  P.rect(0, 58, 120, 48, '#f1ece2');
  [[4, 36], [42, 36], [80, 36]].forEach(([x, w]) => { snowView(P, x, 61, w, 38); flakes(P, x, 61, w, 22, 6); P.rect(x + w / 2 - 1, 61, 1, 38, '#e3ddd0'); });
  // the bird feeder outside, in the middle window
  P.rect(59, 80, 2, 19, '#5b3519'); P.poly([[52, 80], [60, 74], [68, 80]], '#d9584a'); P.rect(54, 80, 12, 4, '#a8754f'); P.rect(55, 84, 10, 1, '#f4d58d');
  // ledge
  P.rect(0, 99, 120, 3, '#c78755'); P.rect(0, 102, 120, 4, '#8f5d34');
  aPlanks(P, '#d8cdb8', '#cfc3ab', '#b3a68b', 106);
  aSides(P, '#b3a68b');
  P.tintPoly([[4, 106], [116, 106], [120, 140], [0, 140]], '#ffffff', 0.12);
  // Toopertti outside the right window, knocking
  P.feet(sp(tooperttiSide(), 12, true), 104, 98, false);
  [[93, 88], [92, 92], [93, 96]].forEach(([x, y]) => P.rect(x, y, 3, 1, '#ffffff'));
  ov += ptxt(100, 76, 'KOP KOP!', { size: 12, fill: '#7fe0ff', anchor: 'middle' });
  // Pilli leaping up at the glass
  const pb = P.feet(sp(pilliSitting(), 15), 90, 101, false);
  ov += ptxt(80, pb.y + 4, '!', { size: 16, fill: '#ff5d5d', anchor: 'middle' }) + ptxt(84, 112, 'Lintu!', { size: 11, fill: '#f29ad0', anchor: 'middle' });
  // plants and a wicker chair
  P.rect(8, 112, 12, 10, '#b4583a'); P.rect(7, 110, 14, 3, '#c96b4a');
  [[9, 98, 3, 12], [13, 94, 3, 16], [17, 100, 3, 10]].forEach(([x, y, w, h], i) => P.rect(x, y, w, h, i % 2 ? '#3e7d3a' : '#6cbf4a'));
  P.tintRect(8, 122, 12, 2, '#000000', 0.25);
  P.rect(92, 140, 24, 6, '#d9b04f'); P.rect(92, 134, 24, 6, '#c9a15a'); for (let x = 93; x < 116; x += 3) P.rect(x, 134, 1, 12, '#a8853f');
  P.rect(94, 146, 2, 8, '#a8853f'); P.rect(112, 146, 2, 8, '#a8853f'); P.rect(92, 128, 24, 6, '#e0c070');
  P.tintRect(92, 154, 24, 2, '#000000', 0.25);
  // tipped-over bird food bag and the spilled seeds
  P.poly([[14, 150], [32, 144], [36, 160], [18, 166]], '#e2bd8e'); P.poly([[32, 144], [38, 146], [40, 158], [36, 160]], '#c49a6c');
  P.rect(22, 152, 6, 4, '#3f7fd6'); P.set(24, 153, '#f2d33a');
  [[40, 162], [44, 166], [38, 168], [48, 160]].forEach(([x, y]) => seed(P, x, y));
  [[64, 146], [78, 180], [24, 200]].forEach(([x, y], i) => { seed(P, x, y); seed(P, x + 4, y + 2); if (i) spark(P, x + 2, y - 5); });
  ov += ptxt(26, 140, 'siemenet', { size: 10, fill: '#ffe14d', anchor: 'middle' });
  // Toto, sneaking to the seeds while Pilli is busy
  const tb = P.feet(sp(pigSide('toto'), 20), 56, 190);
  seed(P, tb.x + tb.w - 2, tb.y + 12);
  ov += ptxt(56, tb.y - 2, 'nyt!', { size: 12, fill: '#ffe14d', anchor: 'middle' });
  return pixScene(P, ov) + hud('pixel', {
    kicker: 'TEHTÄVÄ 9 · LUKU 2', title: 'Kuka koputtaa?', obj: 'Kerää siemenet, kun Pilli katsoo ikkunasta.',
    progress: '<span class="it got">•</span><span class="it got">•</span><span class="it">•</span><span class="it">•</span>',
    portrait: pixPortrait('toto'),
    meters: [{ label: 'MELU', value: 0.25, color: '#ff9d3c' }, { label: 'PILLI', kind: 'text', text: 'ikkunalla · 3 s' }],
    action: 'VINGU!', papana: '×3', joy: [10, -8],
  });
}

// =====================================================================
// Mission 10, study: Simo sniffs Taco. Pulla will hiss at him.
// =====================================================================
function studyRoom(P) {
  aWall(P, '#3f6b6b', '#467777', '#6fa3a3', '#2c4f4f');
  // bookshelf
  P.rect(4, 62, 30, 50, '#7a4a2a'); P.rect(6, 64, 26, 46, '#5b3519');
  [70, 82, 94].forEach((y, r) => { let x = 7; ['#d9584a', '#4f78b8', '#e9c46a', '#6cbf4a', '#8a74b3', '#f1ece2', '#d96bb0'].forEach((c, i) => { const w = 2 + ((i + r) % 2); P.rect(x, y - 6 - ((i * r) % 2), w, 7 + ((i * r) % 2), c); x += w + (i % 3 === 2 ? 1 : 0); }); P.rect(6, y + 1, 26, 2, '#7a4a2a'); });
  P.rect(8, 100, 10, 7, '#c49a6c'); P.rect(20, 102, 8, 5, '#a8754f');
  P.tintRect(4, 112, 30, 2, '#000000', 0.25);
  // window
  P.rect(44, 68, 30, 22, '#e9e1f7'); snowView(P, 46, 70, 26, 18); P.rect(58, 70, 2, 18, '#e9e1f7');
  aPlanks(P, '#9a7652', '#a37e58', '#7d5d3e');
  aSides(P, '#2c4f4f');
  // desk with a screen, and the hay cubes underneath
  P.rect(70, 92, 20, 14, '#2c2a31'); P.rect(72, 94, 16, 9, '#7fc8f0'); P.rect(78, 106, 4, 3, '#2c2a31');
  P.rect(66, 108, 50, 4, '#c78755'); P.rect(66, 108, 50, 1, '#e0a273'); P.rect(66, 112, 50, 3, '#7a4a2a');
  P.rect(67, 115, 3, 22, '#5b3519'); P.rect(112, 115, 3, 22, '#5b3519');
  P.tintRect(70, 115, 42, 22, '#000000', 0.32);
  [[84, 128], [92, 130], [100, 128]].forEach(([x, y]) => { P.rect(x, y, 6, 5, '#c7cf5a'); P.rect(x, y, 6, 1, '#e6ec8f'); P.rect(x + 2, y + 1, 1, 4, '#9aa83c'); });
  // rug
  P.ellipse(52, 170, 40, 15, '#8f3f3f'); P.ellipse(52, 170, 37, 13, '#b9544e'); P.ellipse(52, 170, 26, 8, '#d9c27a'); P.ellipse(52, 170, 24, 7, '#b9544e');
}
function sceneSimoStudy() {
  const P = new Pix(120, 247, '#1b1630');
  let ov = '';
  studyRoom(P);
  spark(P, 82, 122); spark(P, 106, 124);
  ov += ptxt(92, 146, 'heinäkuutiot', { size: 10, fill: '#ffe14d', anchor: 'middle' });
  // Pulla on a cushion, eyes open: she'll hiss at Simo
  P.ellipse(20, 140, 16, 6, '#4f78b8'); P.ellipse(20, 139, 14, 5, '#7fa4dd');
  P.feet(sp(pullaLying({ open: true }), 20), 20, 140, false);
  ov += ptxt(20, 152, 'Pulla', { size: 11, fill: '#c9bfff', anchor: 'middle' });
  // Simo sniffing Taco
  const sb = P.feet(sp(simoSide({ sniff: true }), 26), 40, 184);
  const tb = P.feet(sp(pigSide('taco'), 20, true), 76, 186);
  ov += ptxt(58, 158, 'nuuh', { size: 12, fill: '#ffe14d', anchor: 'middle' }) + ptxt(64, 152, 'nuuh', { size: 12, fill: '#ffe14d', anchor: 'middle' });
  ov += ptxt(80, tb.y - 2, '!', { size: 16, fill: '#ffffff', anchor: 'middle' });
  ov += ptxt(36, 194, 'Simo', { size: 11, fill: '#c9bfff', anchor: 'middle' });
  [[30, 166], [27, 160], [24, 154]].forEach(([x, y]) => P.rect(x, y, 2, 1, '#7fe0ff'));
  return pixScene(P, ov) + hud('pixel', {
    kicker: 'TEHTÄVÄ 10', title: 'Nuuskija', obj: 'Hae heinäkuutiot pöydän alta. Simo haluaa tutustua!',
    portrait: pixPortrait('taco'),
    meters: [{ label: 'SIMO', kind: 'text', text: 'nuuskii sinua · 2 s' }, { label: 'PIILOSSA', kind: 'text', text: 'ei' }],
    action: 'PIILOUDU', papana: '∞', joy: [0, 0],
  });
}
// The same room with the "new friend" card on top: shown once, before the mission.
function newFriendScreen() {
  const P = new Pix(120, 247, '#1b1630');
  studyRoom(P);
  P.feet(sp(simoSide(), 26), 60, 180);
  const c = CHARS.find((x) => x.id === 'simo');
  return pixScene(P) + `<div class="dim"></div><div class="hud hud-pixel">
    <div class="friend-pop">
      <div class="m-kicker">UUSI TUTTAVUUS!</div>
      <div class="fp-art">${charSvg('simo', 6)}</div>
      <div class="rw-title">Simo</div>
      <div class="fp-sp">${c.sp} · ${c.tag}</div>
      <div class="fp-txt">${c.peli}</div>
      <div class="fp-tip">${c.vinkki}</div>
      <div class="sel-btn">Selvä! ▸</div>
      <div class="fp-foot">Löytyy nyt HAHMOT-sivulta</div>
    </div>
  </div>`;
}

// =====================================================================
// Mission 13, front yard in snow: race Toopertti to the snowman's nose.
// =====================================================================
function sceneSnowman() {
  const P = new Pix(120, 247, '#1b1630');
  let ov = '';
  // red wooden house front with the door, a window and a wreath
  P.rect(0, 54, 120, 4, '#eef4fb'); P.rect(0, 58, 120, 44, '#a8463a'); for (let y = 62; y < 102; y += 5) P.rect(0, y, 120, 1, '#8f3a30');
  P.rect(8, 66, 26, 20, '#f1ece2'); P.rect(10, 68, 22, 16, '#ffe9a6'); P.rect(20, 68, 2, 16, '#f1ece2'); P.rect(10, 75, 22, 1, '#f1ece2');
  P.rect(46, 62, 22, 40, '#f1ece2'); P.rect(48, 64, 18, 38, '#4f9a7a'); P.rect(63, 82, 2, 3, '#e9c46a');
  P.ellipse(57, 72, 5, 5, '#2f6b3a'); P.ellipse(57, 72, 2.5, 2.5, '#4f9a7a'); P.rect(55, 76, 4, 2, '#d9372b');
  P.rect(42, 102, 30, 3, '#a8a2b8'); P.rect(40, 105, 34, 3, '#8a8499');
  // bird feeder on a pole
  P.rect(99, 76, 2, 34, '#5b3519'); P.poly([[90, 76], [100, 68], [110, 76]], '#d9584a'); P.rect(92, 76, 16, 5, '#a8754f'); P.rect(93, 81, 14, 1, '#f4d58d');
  // snow: deep drifts, a trodden path, and tracks
  P.rect(0, 108, 120, 139, '#f4f8fc');
  for (let i = 0; i < 120; i++) P.set((i * 37) % 120, 110 + ((i * 53) % 136), '#e1eaf5');
  [[18, 150, 18, 7], [100, 160, 20, 8], [92, 214, 24, 9], [16, 230, 20, 7]].forEach(([x, y, rx, ry]) => { P.ellipse(x, y + 2, rx, ry, '#d5e3f2'); P.ellipse(x, y, rx, ry - 1, '#ffffff'); });
  for (let y = 108; y < 247; y++) { const x = 57 + Math.sin((y - 108) / 22) * 10; P.rect(Math.round(x - 6), y, 12, 1, '#dbe5f0'); }
  for (let y = 196; y < 240; y += 6) { P.set(36 + ((y / 6) % 2) * 3, y, '#b9c8da'); P.set(37 + ((y / 6) % 2) * 3, y + 1, '#b9c8da'); }
  ov += ptxt(26, 128, 'syvä lumi', { size: 10, fill: '#8aa0b8', anchor: 'middle' }) + ptxt(84, 236, 'polku', { size: 10, fill: '#8aa0b8', anchor: 'middle' });
  // snowman with a carrot nose
  P.tintEllipse(64, 172, 15, 3, '#5a7a9a', 0.25);
  P.ellipse(64, 162, 13, 11, '#c8d6e6'); P.ellipse(63, 161, 12, 10, '#ffffff');
  P.ellipse(64, 145, 10, 8, '#c8d6e6'); P.ellipse(63, 144, 9, 7, '#ffffff');
  P.ellipse(64, 131, 8, 7, '#c8d6e6'); P.ellipse(63, 130, 7, 6, '#ffffff');
  P.rect(56, 137, 16, 3, '#d9372b'); P.rect(66, 139, 3, 6, '#d9372b');
  P.set(61, 129, '#1d1e2b'); P.set(66, 129, '#1d1e2b'); [[62, 144], [62, 148], [62, 152]].forEach(([x, y]) => P.set(x, y, '#1d1e2b'));
  P.poly([[66, 131], [76, 132], [66, 134]], '#f08a2c'); P.set(70, 132, '#c96a1a');
  P.line([54, 144], [44, 136], '#5b3519'); P.line([73, 144], [84, 138], '#5b3519');
  spark(P, 80, 128);
  ov += ptxt(64, 118, 'porkkana!', { size: 11, fill: '#f08a2c', anchor: 'middle' });
  // Toopertti diving from the feeder
  P.feet(sp(tooperttiSide({ fly: true }), 12, true), 90, 118, false);
  for (let t = 0; t < 1; t += 0.2) P.set(Math.round(98 - t * 6), Math.round(92 + t * 18), '#7fe0ff');
  ov += ptxt(96, 100, 'ti-ti-tyy!', { size: 10, fill: '#7fe0ff', anchor: 'middle' });
  // Taika bounding in the snow
  const tb = P.feet(sp(taikaSide(), 30), 30, 190);
  [[12, 188], [50, 190], [18, 180], [46, 182]].forEach(([x, y]) => { P.ellipse(x, y, 3, 2, '#ffffff'); P.set(x - 2, y - 2, '#ffffff'); });
  ov += ptxt(30, tb.y - 2, 'HYPPY!', { size: 12, fill: '#ff8fb1', anchor: 'middle' });
  // Toto on the path
  P.feet(sp(pigSide('toto', { hat: 'karvalakki' }), 20), 70, 194);
  return pixScene(P, ov) + hud('pixel', {
    kicker: 'TEHTÄVÄ 13', title: 'Lumiukon nenä', obj: 'Hae porkkananenä ennen Tooperttia!',
    portrait: pixPortrait('toto', 'karvalakki'),
    meters: [{ label: 'NENÄ', value: 0.6, color: '#f08a2c', note: 'Toopertti nokkii!' }, { label: 'KYLMÄ', value: 0.35, color: '#7fe0ff' }],
    action: 'VINGU!', papana: '×3', joy: [4, -18],
  });
}

// =====================================================================
// Mission 16, finale 2: Christmas morning. Toopertti flies around inside.
// =====================================================================
function sceneChristmas() {
  const P = new Pix(120, 247, '#1b1630');
  let ov = '';
  aWall(P, '#5c4a7d', '#665392', '#8a74b3', '#3e3158');
  // garland with lights along the top of the wall
  for (let x = 0; x < 120; x++) { const y = 68 + Math.round(Math.abs(Math.sin(x / 9.5)) * 4); P.set(x, y, '#2f6b3a'); P.set(x, y + 1, '#3e7d3a'); if (x % 6 === 0) P.set(x, y + 2, ['#ff5d5d', '#ffe14d', '#7fe0ff', '#8fd16f'][(x / 6) % 4]); }
  // open window, snowy night: this is how Toopertti got in
  P.rect(8, 74, 28, 22, '#e9e1f7'); P.rect(10, 76, 24, 18, '#1f2f57'); P.rect(10, 88, 24, 6, '#dfe9f3');
  [[13, 79], [24, 78], [30, 83], [17, 84]].forEach(([x, y]) => P.set(x, y, '#ffffff'));
  P.poly([[22, 76], [30, 72], [30, 98], [22, 94]], '#cfc8e6'); P.poly([[23, 77], [29, 74], [29, 95], [23, 93]], '#9fb8e0');
  ov += ptxt(20, 108, 'auki!', { size: 10, fill: '#7fe0ff', anchor: 'middle' });
  aPlanks(P, '#b07a49', '#b9824f', '#8f5d34');
  aSides(P, '#3e3158');
  // Christmas tree with lights and presents
  P.rect(96, 120, 4, 8, '#5b3519');
  [[98, 64, 8, 82], [98, 78, 13, 98], [98, 92, 17, 112], [98, 104, 20, 124]].forEach(([cx, top, hw, bot]) => P.poly([[cx - hw, bot], [cx, top], [cx + hw, bot]], '#2f6b3a'));
  [[98, 78, 8, 82], [98, 92, 12, 98], [98, 104, 15, 112]].forEach(([cx, , hw, y]) => P.rect(cx - hw, y - 2, hw * 2, 1, '#3e7d3a'));
  [[94, 84], [102, 90], [90, 100], [106, 104], [96, 108], [86, 118], [110, 118], [100, 116]].forEach(([x, y], i) => P.set(x, y, ['#ff5d5d', '#ffe14d', '#7fe0ff', '#ff8fb1'][i % 4]));
  P.poly(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 2 : 5; return [98 + Math.cos(a) * r, 64 + Math.sin(a) * r]; }), '#ffe14d');
  P.rect(82, 124, 10, 8, '#d9584a'); P.rect(86, 124, 2, 8, '#ffe14d'); P.rect(82, 127, 10, 1, '#ffe14d');
  P.rect(104, 126, 9, 6, '#4f78b8'); P.rect(108, 126, 1, 6, '#f1ece2');
  P.tintRect(80, 132, 36, 2, '#000000', 0.3);
  spark(P, 96, 132); ov += ptxt(98, 144, 'lahjat 2/3', { size: 10, fill: '#ffe14d', anchor: 'middle' });
  // rug
  P.ellipse(56, 168, 44, 18, '#2f4f86'); P.ellipse(56, 168, 41, 16, '#4f78b8'); P.ellipse(56, 168, 30, 11, '#d9c27a'); P.ellipse(56, 168, 28, 10, '#4f78b8');
  // Toopertti loose in the house, and the chase
  for (let a = 0.2; a < 3.6; a += 0.25) P.set(Math.round(56 + Math.cos(a) * 26), Math.round(132 - Math.sin(a) * 14), '#7fe0ff');
  P.feet(sp(tooperttiSide({ fly: true }), 12), 58, 128, false);
  ov += ptxt(58, 110, 'ti-ti-tyy!', { size: 11, fill: '#7fe0ff', anchor: 'middle' });
  P.feet(sp(pilliSitting(), 15, true), 36, 160);
  ov += ptxt(26, 132, 'Lintu!', { size: 11, fill: '#f29ad0', anchor: 'middle' });
  P.feet(sp(simoSide(), 24), 84, 176);
  ov += ptxt(98, 160, 'hau?', { size: 11, fill: '#ffffff', anchor: 'middle' });
  // Chico carrying his present to the tree
  const cb = P.feet(sp(pigSide('chico', { hat: 'poro' }), 20), 52, 198);
  P.rect(cb.x + cb.w - 4, cb.y + 10, 7, 6, '#6cbf4a'); P.rect(cb.x + cb.w - 1, cb.y + 10, 1, 6, '#d9372b'); P.rect(cb.x + cb.w - 4, cb.y + 12, 7, 1, '#d9372b');
  return pixScene(P, ov) + hud('pixel', {
    kicker: 'TEHTÄVÄ 16 · FINAALI', title: 'Jouluaamu', obj: 'Lahjat kuusen alle ennen kuin lapset heräävät!',
    portrait: pixPortrait('chico', 'poro'),
    meters: [{ label: 'AIKA', value: 0.55, color: '#7fe0ff', note: '1:38' }, { label: 'VAIHDA', kind: 'text', text: 'Toto ✓ · <b>Chico</b> · Taco ✓' }],
    action: 'POMOTA', papana: '×4', joy: [16, -10],
  });
}
