// Marsupeli storyboard: game-screen scenes (360 x 740 phone screens) and UI.

const CAST = {
  toto: { name: 'Tortilla', nick: 'Toto', tag: 'Äänekäs seikkailija', ab: 'VINGU!', abTxt: 'kova vinkaisu harhauttaa koirat', warn: 'Kova ääni herättää eläimet', stats: [3, 1, 3] },
  chico: { name: 'Chico', nick: '', tag: 'Hiljainen pomo', ab: 'POMOTA', abTxt: 'tuijotus siirtää muut tieltä', warn: 'Ahmii ja saa mahakivun', stats: [2, 3, 2] },
  taco: { name: 'Taco', nick: '', tag: 'Ujo piilottelija', ab: 'PIILOUDU', abTxt: 'katoaa varjoihin', warn: 'Papanoita tulee koko ajan', stats: [1, 2, 1] },
};
const STATS = ['Nopeus', 'Hiljaisuus', 'Rohkeus'];

// place a rendered figure inside a scene, anchored at top-left (x, y), given width
function place(r, x, y, w, extra = '') {
  const [vx, vy, vw, vh] = r.vb, h = (w * vh) / vw;
  return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vx} ${vy} ${vw} ${vh}" overflow="visible" ${extra}>${r.inner}</svg>`;
}
// anchored by bottom-centre
function placeFeet(r, cx, by, w, extra = '') {
  const [, , vw, vh] = r.vb, h = (w * vh) / vw;
  return place(r, cx - w / 2, by - h, w, extra);
}
const headOf = (r, vb = [100, 8, 112, 120]) => ({ ...r, vb });

// ---------- character select ----------
function selectScreen(style) {
  const pips = (n, total = 3) => Array.from({ length: total }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
  const cards = PIGS.map((n, idx) => {
    const c = CAST[n];
    return `<div class="card ${idx === 0 ? 'on' : ''}">
      <div class="card-art">${svgOf(pigArt(style, n))}</div>
      <div class="card-info">
        <div class="card-name">${c.name}${c.nick ? ` <span>”${c.nick}”</span>` : ''}</div>
        <div class="card-tag">${c.tag}</div>
        <div class="card-ab"><b>${c.ab}</b> ${c.abTxt}</div>
        <div class="card-warn">${c.warn}</div>
        <div class="stats">${STATS.map((s, i) => `<div><span>${s}</span><em>${pips(c.stats[i])}</em></div>`).join('')}</div>
      </div>
    </div>`;
  }).join('');
  return `<div class="select sel-${style}">
    <div class="sel-logo">MARSUPELI</div>
    <div class="sel-title">Valitse marsu</div>
    <div class="cards">${cards}</div>
    <div class="sel-btn">Aloita seikkailu ▸</div>
  </div>`;
}

// ---------- in-game HUD ----------
function hud(style, o) {
  const meters = o.meters.map((m) => `<div class="meter mk-${m.kind || 'bar'}"><span class="m-label">${m.label}</span>${
    m.kind === 'icons' ? `<span class="m-icons">${m.icons}</span>` :
    m.kind === 'text' ? `<span class="m-text">${m.text}</span>` :
    `<span class="m-bar"><i style="width:${m.value * 100}%;${m.color ? `background:${m.color}` : ''}"></i></span>`}${m.note ? `<span class="m-note">${m.note}</span>` : ''}</div>`).join('');
  return `<div class="hud hud-${style}">
    <div class="mission"><div class="m-kicker">${o.kicker}</div><div class="m-title">${o.title}</div><div class="m-obj">${o.obj}</div>${o.progress ? `<div class="m-prog">${o.progress}</div>` : ''}</div>
    <div class="status"><div class="portrait">${o.portrait}</div><div class="meters">${meters}</div></div>
    <div class="joy" style="--kx:${o.joy?.[0] ?? 14}px;--ky:${o.joy?.[1] ?? -10}px"><div class="knob"></div></div>
    <div class="act">${o.action}</div>
    ${o.action2 ? `<div class="act2">${o.action2}</div>` : ''}
    ${o.papana ? `<div class="act3 papana"><span class="pel"></span><b>PAPANA</b><em>${o.papana}</em></div>` : ''}
    ${o.popcorn ? `<div class="act2 popcorn"><b>POP</b><b>CORN</b></div>` : ''}
  </div>`;
}

// ---------- shared helpers ----------
function pxEllipse(cx, cy, rx, ry, fill, step = 4) {
  let s = '';
  for (let y = -ry; y < ry; y += step) {
    const yy = y + step / 2, half = rx * Math.sqrt(Math.max(0, 1 - (yy * yy) / (ry * ry)));
    const w = Math.round(half / step) * step;
    if (w > 0) s += `<rect x="${cx - w}" y="${cy + y}" width="${w * 2}" height="${step}" fill="${fill}"/>`;
  }
  return s;
}

// =====================================================================
// A: PIXEL ART, top-down. Toto explores the living room (fog of war).
// =====================================================================
function sceneA() {
  const r = (x, y, w, h, f, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${ex}/>`;
  let s = `<svg class="scene" viewBox="0 0 360 740" shape-rendering="crispEdges"><defs>
    <pattern id="pxFloor" width="96" height="48" patternUnits="userSpaceOnUse">
      ${r(0, 0, 96, 48, '#b9824f')}${r(0, 0, 96, 4, '#c99461')}${r(0, 20, 96, 4, '#8f5d34')}${r(0, 24, 96, 4, '#c99461')}${r(0, 44, 96, 4, '#8f5d34')}
      ${r(44, 0, 4, 24, '#8f5d34')}${r(88, 24, 4, 24, '#8f5d34')}${r(20, 28, 8, 4, '#a8733f')}${r(64, 8, 12, 4, '#a8733f')}
    </pattern></defs>`;
  s += r(0, 0, 360, 740, '#1b1630');
  // room
  s += r(20, 140, 320, 556, 'url(#pxFloor)');
  // walls
  s += r(8, 128, 344, 16, '#5c4a7d') + r(8, 128, 344, 4, '#8a74b3');
  s += r(8, 128, 16, 580, '#5c4a7d') + r(8, 128, 4, 580, '#8a74b3');
  s += r(336, 128, 16, 580, '#5c4a7d') + r(348, 128, 4, 580, '#3e3158');
  s += r(8, 692, 228, 16, '#5c4a7d') + r(300, 692, 52, 16, '#5c4a7d') + r(8, 692, 228, 4, '#8a74b3') + r(300, 692, 52, 4, '#8a74b3');
  // rug
  s += r(56, 356, 248, 208, '#2f4f86') + r(64, 364, 232, 192, '#4f78b8') + r(76, 376, 208, 168, '#d9c27a') + r(80, 380, 200, 160, '#4f78b8');
  for (let i = 0; i < 5; i++) s += r(172 - i * 16, 444 - 4 + 0, 4, 8, '#7fa4dd') + r(184 + i * 16, 444 - 4, 4, 8, '#7fa4dd');
  s += pxEllipse(180, 460, 36, 24, '#7fa4dd', 4) + pxEllipse(180, 460, 24, 16, '#4f78b8', 4);
  // sofa
  s += r(68, 168, 224, 76, '#1f4a36') + r(72, 172, 216, 20, '#2f6b4f') + r(92, 192, 176, 48, '#47956c') + r(92, 192, 176, 4, '#6cb58b');
  s += r(148, 196, 4, 44, '#2f6b4f') + r(208, 196, 4, 44, '#2f6b4f') + r(72, 172, 20, 68, '#2f6b4f') + r(268, 172, 20, 68, '#2f6b4f');
  s += r(100, 200, 28, 20, '#e9c46a') + r(104, 204, 20, 12, '#f4d58d'); // cushion
  // coffee table + lettuce plate
  s += r(120, 404, 120, 68, '#5b3519') + r(124, 404, 112, 60, '#a8693d') + r(124, 404, 112, 4, '#c78755');
  s += pxEllipse(156, 432, 16, 12, '#f1ece2') + pxEllipse(156, 432, 8, 8, '#6cbf4a') + r(196, 420, 16, 20, '#d9584a') + r(200, 416, 8, 4, '#f1ece2');
  // bookshelf (top-down)
  s += r(304, 260, 32, 180, '#4a2c17') + r(308, 264, 24, 172, '#6b4226');
  ['#d9584a', '#e9c46a', '#4f78b8', '#6cbf4a', '#b36bd6', '#e9c46a', '#d9584a', '#4f78b8', '#f1ece2', '#6cbf4a'].forEach((c, i) => { s += r(312, 270 + i * 16, 16, 12, c); });
  // plant
  s += pxEllipse(312, 180, 20, 16, '#b4583a') + pxEllipse(312, 176, 16, 12, '#3e7d3a') + r(300, 164, 8, 8, '#6cbf4a') + r(316, 172, 8, 8, '#6cbf4a') + r(308, 184, 8, 4, '#6cbf4a');
  // dog bed + Tikva
  s += pxEllipse(96, 304, 72, 44, '#8f3328') + pxEllipse(96, 304, 64, 36, '#b5473a') + pxEllipse(96, 304, 52, 26, '#e27b62');
  s += place(renderPixel(tikvaTop(), PAL.pixel, 28), 36, 266, 120);
  // footprints from the door
  [[268, 676], [260, 652], [248, 628], [236, 604], [226, 580], [220, 556]].forEach(([x, y]) => { s += r(x, y, 4, 4, '#e8d3a8') + r(x + 8, y + 4, 4, 4, '#e8d3a8'); });
  // lost sock (target) + sparkles
  s += r(116, 544, 24, 8, '#d9584a') + r(116, 552, 24, 28, '#f1ece2') + r(116, 560, 24, 4, '#d9584a') + r(116, 568, 24, 4, '#d9584a');
  s += r(100, 576, 40, 16, '#f1ece2') + r(100, 588, 40, 4, '#bdb4a6') + r(100, 576, 8, 16, '#d9584a') + r(112, 544, 4, 32, '#2a1d17') + r(140, 544, 4, 48, '#2a1d17') + r(96, 576, 4, 16, '#2a1d17') + r(96, 592, 48, 4, '#2a1d17') + r(112, 540, 32, 4, '#2a1d17') + r(96, 572, 16, 4, '#2a1d17');
  const spark = (x, y) => r(x, y - 4, 4, 12, '#ffe14d') + r(x - 4, y, 12, 4, '#ffe14d');
  s += spark(92, 548) + spark(156, 556) + spark(124, 612);
  // Toto
  s += place(renderPixel(pigTop('toto'), PAL.pixel, 22, { flip: true }), 152, 478, 96);
  // fog of war
  const vis = [200, 512], R0 = 120;
  const explored = [[268, 690], [250, 630], [96, 304], [110, 400], [170, 440]];
  let fog = '';
  for (let y = 128; y < 740; y += 8) {
    let runStart = 0, runA = null;
    const flush = (x) => { if (runA) fog += `<rect x="${runStart}" y="${y}" width="${x - runStart}" height="8" fill="#120e22" fill-opacity="${runA}"/>`; };
    for (let x = 0; x <= 360; x += 8) {
      let a = null;
      if (x < 360) {
        const cx = x + 4, cy = y + 4, d = Math.hypot(cx - vis[0], cy - vis[1]);
        const ex = explored.some(([ex2, ey]) => Math.hypot(cx - ex2, cy - ey) < 84);
        a = d < R0 ? null : d < R0 + 16 ? '.32' : ex ? '.58' : '.94';
      }
      if (a !== runA || x === 360) { flush(x); runStart = x; runA = a; }
    }
  }
  s += fog;
  s += `<text x="160" y="284" class="px-txt" fill="#c9bfff" font-size="16">z</text><text x="172" y="268" class="px-txt" fill="#c9bfff" font-size="22">Z</text>`;
  s += `<text x="40" y="364" class="px-txt" fill="#c9bfff" font-size="13">Tikva nukkuu</text>`;
  s += `<text x="124" y="532" class="px-txt" fill="#ffe14d" font-size="20">!</text>`;
  s += '</svg>';
  return s + hud('pixel', {
    kicker: 'TEHTÄVÄ 2/5', title: 'Kadonnut sukka', obj: 'Löydä 3 hukattua aarretta olohuoneesta',
    progress: '<span class="it got">🧦</span><span class="it">?</span><span class="it">?</span>',
    portrait: svgOf(headOf(renderPixel(pigSide('toto'), PAL.pixel, 30), [17, 0, 16, 18])),
    meters: [{ label: 'MELU', value: 0.7, color: '#ff9d3c', note: 'Älä herätä Tikvaa!' }],
    action: 'VINGU!', action2: 'KARTTA', joy: [16, 10],
  });
}

// =====================================================================
// B: FLAT VECTOR, side view. Chico's cucumber heist in the kitchen.
// =====================================================================
function sceneB() {
  const O = '#3b2a20', st = `stroke="${O}" stroke-width="4" stroke-linejoin="round"`;
  let s = `<svg class="scene" viewBox="0 0 360 740"><defs>
    <pattern id="vDots" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="2.5" fill="#ffd9a8"/><circle cx="21" cy="21" r="2.5" fill="#ffd9a8"/></pattern>
    <pattern id="vTiles" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#fff6e6"/><rect width="22" height="22" fill="none" stroke="#f1d3a6" stroke-width="2"/></pattern>
  </defs>`;
  s += `<rect width="360" height="740" fill="#ffe8c8"/><rect width="360" height="612" fill="url(#vDots)"/>`;
  // window
  s += `<rect x="24" y="176" width="134" height="116" rx="12" fill="#a9e1f7" ${st}/><path d="M48 232c0-12 18-14 22-6 4-10 24-8 24 4 10 0 12 12 2 14H52c-8 0-10-10-4-12z" fill="#fff"/><path d="M91 178v112M26 234h130" ${st}/><rect x="16" y="288" width="150" height="14" rx="6" fill="#fff4e0" ${st}/>`;
  // upper cabinets
  s += `<rect x="196" y="146" width="180" height="94" rx="8" fill="#8ed1b6" ${st}/><path d="M286 150v86" ${st}/><circle cx="276" cy="212" r="5" fill="${O}"/><circle cx="296" cy="212" r="5" fill="${O}"/>`;
  // backsplash, counter, lower cabinets
  s += `<rect x="180" y="240" width="200" height="118" fill="url(#vTiles)"/>`;
  s += `<rect x="184" y="376" width="196" height="238" rx="6" fill="#8ed1b6" ${st}/><rect x="198" y="420" width="70" height="170" rx="8" fill="#a6dcc6" ${st}/><rect x="282" y="420" width="70" height="170" rx="8" fill="#a6dcc6" ${st}/><circle cx="256" cy="505" r="5" fill="${O}"/><circle cx="294" cy="505" r="5" fill="${O}"/><path d="M190 400h186" ${st}/>`;
  s += `<rect x="172" y="354" width="210" height="24" rx="8" fill="#fdf4e4" ${st}/>`;
  // cutting board + cucumber + sparkles
  s += `<rect x="252" y="340" width="96" height="16" rx="6" fill="#e2a868" ${st}/>`;
  s += `<g transform="rotate(-6 300 326)"><rect x="262" y="314" width="80" height="24" rx="12" fill="#5fb04a" ${st}/><path d="M272 320h56" stroke="#8fd16f" stroke-width="5" stroke-linecap="round"/><circle cx="284" cy="330" r="2" fill="#3c7f2e"/><circle cx="304" cy="327" r="2" fill="#3c7f2e"/><circle cx="322" cy="331" r="2" fill="#3c7f2e"/></g>`;
  const star = (x, y, k = 1) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0-12C2-3 3-2 12 0 3 2 2 3 0 12-2 3-3 2-12 0-3-2-2-3 0-12Z" fill="#ffd23f" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>`;
  s += star(254, 304, 0.9) + star(350, 300, 0.7) + star(334, 286, 0.45);
  // chair
  s += `<rect x="38" y="326" width="16" height="290" rx="6" fill="#f2a65a" ${st}/><rect x="38" y="352" width="16" height="14" fill="#e08a3c"/><rect x="38" y="392" width="16" height="14" fill="#e08a3c"/><rect x="126" y="484" width="14" height="130" rx="5" fill="#f2a65a" ${st}/><path d="M54 560h72" ${st}/><rect x="30" y="468" width="118" height="20" rx="7" fill="#f7b46e" ${st}/>`;
  // floor
  s += `<rect x="-4" y="612" width="368" height="140" fill="#e9b27a" ${st}/><path d="M0 660h360M0 708h360M90 612v48M230 660v48M150 708v40" stroke="#d39a62" stroke-width="3"/>`;
  // Taika asleep
  s += placeFeet(renderVector(taikaSide(), PAL.vector, { flip: true }), 238, 616, 206);
  s += `<text x="150" y="530" class="v-zzz" font-size="22">z</text><text x="164" y="508" class="v-zzz" font-size="28">Z</text>`;
  s += `<g transform="translate(206 520)"><rect x="0" y="0" width="64" height="24" rx="12" fill="#fff" ${st.replace('4', '3')}/><text x="32" y="17" text-anchor="middle" class="v-tag">Taika</text></g>`;
  // jump arc + dandelion
  s += `<path d="M140 410Q180 270 236 336" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-dasharray="1 14"/><path d="M140 410Q180 270 236 336" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 14"/>`;
  s += `<circle cx="186" cy="304" r="20" fill="#fff" opacity=".7"/><path d="M186 316c-6 4-10 2-12-2" stroke="#4f9a3c" stroke-width="4" fill="none" stroke-linecap="round"/><g>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<ellipse cx="186" cy="296" rx="4" ry="9" transform="rotate(${a} 186 304)" fill="#ffd23f" stroke="${O}" stroke-width="2"/>`).join('')}<circle cx="186" cy="304" r="5" fill="#f5a623" stroke="${O}" stroke-width="2"/></g>`;
  // Chico on the chair
  s += placeFeet(renderVector(pigSide('chico', { kawaii: true }), PAL.vector), 92, 472, 110);
  s += '</svg>';
  return s + hud('vector', {
    kicker: 'TEHTÄVÄ 3', title: 'Kurkkuryöstö', obj: 'Nappaa kurkku tiskipöydältä – älä herätä Taikaa!',
    portrait: svgOf(headOf(renderVector(pigSide('chico', { kawaii: true }), PAL.vector))),
    meters: [{ label: 'MAHA', kind: 'icons', icons: '<i class="on"></i><i class="on"></i><i></i>', note: 'Älä ahmi!' }],
    action: 'POMOTA', action2: 'HYPPÄÄ', joy: [18, -6],
  });
}

// =====================================================================
// C: PAPER CUT-OUT, side view dollhouse. Taco escapes the attic at night.
// =====================================================================
function sceneC() {
  const R = rng(42);
  const pr = (x, y, w, h, fill, filt = 'paper-lift-s', ex = '') => `<path d="${wobblePath(P(0, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]), R)}" fill="${fill}" filter="url(#${filt})" ${ex}/>`;
  const pp = (pts, fill, filt = 'paper-lift-s', ex = '') => `<path d="${wobblePath(P(0, pts), R)}" fill="${fill}" filter="url(#${filt})" ${ex}/>`;
  const pe = (x, y, rx, ry, fill, filt = 'paper-lift-s', ex = '') => `<path d="${wobblePath(E(0, x, y, rx, ry), R)}" fill="${fill}" filter="url(#${filt})" ${ex}/>`;
  let s = `<svg class="scene" viewBox="0 0 360 740"><g filter="url(#paper-tex-big)">`;
  s += `<rect width="360" height="740" fill="#2d3866"/>`;
  // stars + moon
  [[30, 200], [70, 150], [320, 190], [300, 140], [340, 250], [22, 280], [120, 130]].forEach(([x, y], i) => { s += pp([[x, y - 6], [x + 2, y - 2], [x + 6, y], [x + 2, y + 2], [x, y + 6], [x - 2, y + 2], [x - 6, y], [x - 2, y - 2]], i % 2 ? '#ffe9a6' : '#fff3c9'); });
  s += pe(318, 236, 16, 16, '#fff3c9', 'paper-lift') + pe(326, 231, 13, 13, '#2d3866', 'paper-lift-s');
  // ground
  s += pr(-6, 688, 372, 60, '#6c9a5b', 'paper-lift');
  // roof + attic
  s += pp([[6, 306], [180, 150], [354, 306]], '#b4553f', 'paper-lift');
  s += pp([[40, 296], [180, 176], [320, 296]], '#e6cf9f');
  s += pp([[110, 296], [116, 238], [122, 296]], '#cfa86f') + pp([[238, 296], [244, 238], [250, 296]], '#cfa86f');
  // house body
  s += pr(30, 296, 300, 396, '#efe2c7', 'paper-lift');
  // bedroom wallpaper (dots)
  s += pr(38, 306, 284, 172, '#9cc7c6');
  for (let y = 322; y < 470; y += 26) for (let x = 50 + ((y / 26) % 2) * 13; x < 316; x += 26) s += `<circle cx="${x}" cy="${y}" r="3.2" fill="#c3e0dd"/>`;
  // living room wallpaper (stripes)
  s += pr(38, 492, 284, 186, '#e8a68b');
  for (let x = 52; x < 320; x += 24) s += `<rect x="${x}" y="494" width="9" height="182" fill="#f1b9a1"/>`;
  // floors
  s += pr(30, 290, 238, 12, '#8b5a3c', 'paper-lift') + pr(312, 290, 18, 12, '#8b5a3c', 'paper-lift');
  s += pr(118, 476, 212, 14, '#8b5a3c', 'paper-lift') + pr(30, 476, 14, 14, '#8b5a3c', 'paper-lift');
  s += pr(30, 676, 300, 14, '#8b5a3c', 'paper-lift');
  // stairs attic -> bedroom (right)
  s += pp([[318, 302], [328, 302], [272, 478], [262, 478]], '#7a4e33');
  for (let i = 0; i < 6; i++) s += pr(310 - i * 10, 302 + i * 29, 22, 8, '#a8754f');
  // stairs bedroom -> living (left)
  s += pp([[40, 490], [50, 490], [118, 678], [108, 678]], '#7a4e33');
  for (let i = 0; i < 6; i++) s += pr(44 + i * 12, 490 + i * 31, 30, 8, '#a8754f');
  // attic: boxes (hiding spot), suitcase, cobweb
  s += pr(48, 248, 46, 42, '#c49a6c') + pr(60, 222, 30, 28, '#d3ab7e') + pr(52, 262, 38, 4, '#a37a4f');
  s += `<rect x="42" y="214" width="58" height="80" rx="10" fill="none" stroke="#ffe9a6" stroke-width="2.5" stroke-dasharray="6 6"/>`;
  s += `<text x="104" y="246" class="p-label">← piilo</text>`;
  s += pr(196, 262, 40, 28, '#7c8fb3') + pr(206, 256, 20, 6, '#4a5a7d');
  s += `<path d="M180 180l-22 28M180 180l0 30M180 180l22 28M166 196q14 6 28 0M172 205q8 4 16 0" stroke="#fff" stroke-width="1" opacity=".55" fill="none"/>`;
  // poop trail (papanat)
  [[100, 286], [110, 289], [118, 285], [128, 288], [136, 285]].forEach(([x, y]) => { s += pe(x, y, 3.4, 2.2, '#4a2e1c'); });
  // Taco
  s += placeFeet(renderPaper(pigSide('taco'), PAL.paper, { seed: 5 }), 184, 291, 84);
  s += pp([[236, 236], [256, 236], [256, 228], [272, 242], [256, 256], [256, 248], [236, 248]], '#ffe9a6');
  // bedroom: window w/ moon, bed with sleeping Pulla
  s += pr(58, 328, 64, 60, '#f4ead4') + pr(64, 334, 52, 48, '#23305a') + pe(98, 352, 10, 10, '#ffe9a6');
  s += pr(126, 438, 128, 34, '#8b5a3c', 'paper-lift') + pr(130, 428, 120, 18, '#f6f0e0') + pr(150, 426, 100, 22, '#f2c14e') + pr(130, 418, 34, 16, '#ffffff');
  s += pr(128, 470, 8, 8, '#6d4430') + pr(244, 470, 8, 8, '#6d4430');
  s += placeFeet(renderPaper(pullaLying(), PAL.paper, { seed: 11 }), 200, 432, 98);
  s += `<text x="232" y="386" class="p-zzz">z z</text><text x="104" y="416" class="p-label" fill="#fff">Pulla</text>`;
  // living room: lamp, sofa, Pilli on the stairs, cage = goal
  s += pr(258, 600, 70, 72, '#5f8f86', 'paper-lift') + pr(262, 584, 62, 28, '#79a99f') + pr(254, 610, 14, 50, '#4d7a71');
  s += pr(296, 520, 4, 66, '#3a2a22') + pp([[282, 520], [314, 520], [306, 500], [290, 500]], '#f2c14e');
  s += placeFeet(renderPaper(pilliSitting(), PAL.paper, { seed: 9 }), 104, 590, 80);
  s += pe(150, 512, 16, 14, '#fff') + `<text x="150" y="519" text-anchor="middle" class="p-q">?</text>`;
  s += `<text x="70" y="612" class="p-label" fill="#fff">Pilli</text>`;
  // cage
  s += pr(150, 624, 92, 52, '#f2e6c6', 'paper-lift');
  for (let x = 156; x < 240; x += 10) s += `<path d="M${x} 626v48" stroke="#8a8f99" stroke-width="2"/>`;
  s += pr(150, 620, 92, 6, '#c94f3d') + pr(160, 660, 72, 14, '#e6c25a');
  s += pp([[196, 596], [196, 620], [198, 620], [198, 596]], '#3a2a22') + pp([[198, 596], [222, 602], [198, 608]], '#5fb04a');
  s += `<text x="154" y="614" class="p-label" fill="#fff">KOTI</text>`;
  s += `</g></svg>`;
  return s + hud('paper', {
    kicker: 'tehtävä 4', title: 'Pako ullakolta', obj: 'Palaa häkkiin. Pilli vahtii portaita!',
    portrait: svgOf(headOf(renderPaper(pigSide('taco'), PAL.paper, { seed: 5 }))),
    meters: [{ label: 'Papanat', kind: 'icons', icons: '<i></i><i></i><i></i><i></i><i></i>', note: '×5' }, { label: 'Piilossa', kind: 'text', text: 'ei' }],
    action: 'PIILOUDU', action2: 'KARTTA', joy: [20, -4],
  });
}

// =====================================================================
// D: LOW-POLY, isometric living room. Chico sneaks past Tikva.
// =====================================================================
function sceneD() {
  const A = 21.5, B = 12.4, Z = 25, OX = 180, OY = 372;
  const iso = (x, y, z = 0) => [OX + (x - y) * A, OY + (x + y) * B - z * Z];
  const R = rng(17);
  const poly = (pts, fill, ex = '') => `<polygon points="${pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}" fill="${fill}" stroke="${fill}" stroke-width=".8" stroke-linejoin="round" ${ex}/>`;
  const quad = (a, b, c, d, col, k = 1) => poly([a, b, c], shade(col, k * (1 + (R() - 0.5) * 0.06))) + poly([a, c, d], shade(col, k * (0.96 + (R() - 0.5) * 0.06)));
  const box = (x, y, z, w, d, h, c) =>
    quad(iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h), c, 1.14) +
    quad(iso(x, y + d, z), iso(x + w, y + d, z), iso(x + w, y + d, z + h), iso(x, y + d, z + h), c, 0.9) +
    quad(iso(x + w, y, z), iso(x + w, y + d, z), iso(x + w, y + d, z + h), iso(x + w, y, z + h), c, 0.72);
  const N = 8, H = 6;
  let s = `<svg class="scene" viewBox="0 0 360 740"><defs><linearGradient id="lpBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2440"/><stop offset="1" stop-color="#2c2148"/></linearGradient></defs>`;
  s += `<rect width="360" height="740" fill="url(#lpBg)"/>`;
  // faint background facets
  for (let i = 0; i < 40; i++) { const x = R() * 400 - 20, y = R() * 760, k = 30 + R() * 60; s += poly([[x, y], [x + k, y + k * (R() - 0.3)], [x + k * (R() - 0.5), y + k]], '#ffffff', `fill-opacity="${(0.015 + R() * 0.03).toFixed(3)}" stroke-opacity="0"`); }
  // room shadow
  s += poly([iso(0, 0), iso(N + 0.6, 0), iso(N + 0.6, N + 0.6), iso(0, N + 0.6)].map(([x, y]) => [x, y + 14]), '#0d0f1f', 'fill-opacity=".5" stroke-opacity="0"');
  // walls
  for (let i = 0; i < N; i += 2) for (let k = 0; k < H; k += 3) {
    s += quad(iso(0, i, k), iso(0, i + 2, k), iso(0, i + 2, k + 3), iso(0, i, k + 3), '#86a9c9', 0.88);
    s += quad(iso(i, 0, k), iso(i + 2, 0, k), iso(i + 2, 0, k + 3), iso(i, 0, k + 3), '#a9c6de', 1);
  }
  s += box(-0.3, -0.3, 0, 0.3, N + 0.3, H, '#5d7f9c') + box(0, -0.3, 0, N, 0.3, H, '#6e92b0');
  // window on back-right wall, picture on back-left wall
  s += quad(iso(4.4, 0.02, 2.4), iso(7.2, 0.02, 2.4), iso(7.2, 0.02, 4.9), iso(4.4, 0.02, 4.9), '#f6efe2', 1);
  s += quad(iso(4.6, 0.04, 2.6), iso(7.0, 0.04, 2.6), iso(7.0, 0.04, 4.7), iso(4.6, 0.04, 4.7), '#ffb86b', 1);
  s += poly([iso(5.2, 0.05, 2.6), iso(6.6, 0.05, 2.6), iso(5.9, 0.05, 3.9)], '#e8735a');
  s += quad(iso(0.02, 3.0, 2.8), iso(0.02, 5.4, 2.8), iso(0.02, 5.4, 4.6), iso(0.02, 3.0, 4.6), '#f6efe2', 0.9);
  s += poly([iso(0.04, 3.3, 3.0), iso(0.04, 5.1, 3.0), iso(0.04, 4.2, 4.3)], '#5fb04a') + poly([iso(0.04, 4.0, 3.0), iso(0.04, 5.1, 3.0), iso(0.04, 4.8, 3.8)], '#3e8a3a');
  // floor tiles
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) s += quad(iso(i, j), iso(i + 1, j), iso(i + 1, j + 1), iso(i, j + 1), '#c89b6d', 1 + ((i + j) % 2) * 0.04);
  // rug
  for (let i = 2; i < 7; i += 1.25) for (let j = 2.6; j < 7.6; j += 1.25) s += quad(iso(i, j, 0.02), iso(i + 1.25, j, 0.02), iso(i + 1.25, j + 1.25, 0.02), iso(i, j + 1.25, 0.02), '#8a5fbf', 1);
  // vision cone from Tikva
  s += poly([iso(6.3, 2.4, 0.04), iso(2.6, 3.6, 0.04), iso(3.8, 6.8, 0.04)], '#ffe066', 'fill-opacity=".3" stroke="#ffe066" stroke-opacity=".7" stroke-width="1.5"');
  // plant in back corner
  s += box(0.4, 0.4, 0, 0.8, 0.8, 0.9, '#c9643b');
  const pt = iso(0.8, 0.8, 0.9);
  [[-26, -40], [-8, -58], [16, -46], [26, -24], [-20, -16]].forEach(([dx, dy], i) => { s += poly([[pt[0] - 6, pt[1]], [pt[0] + dx, pt[1] + dy], [pt[0] + 6, pt[1] - 2]], i % 2 ? '#3e8a3a' : '#5fb04a'); });
  // bookshelf on back-right wall
  s += box(1.6, 0.1, 0, 2.2, 0.6, 3.6, '#6f4a32');
  ['#d9584a', '#e9c46a', '#4f78b8', '#6cbf4a', '#b36bd6', '#f1ece2'].forEach((c, i) => {
    const row = i < 3 ? 0.6 : 2.0, x0 = 1.8 + (i % 3) * 0.65;
    s += quad(iso(x0, 0.71, row), iso(x0 + 0.5, 0.71, row), iso(x0 + 0.5, 0.71, row + 1.1), iso(x0, 0.71, row + 1.1), c, 0.9);
  });
  // sofa along back-left wall + Pulla on it
  s += box(0.2, 2.0, 0, 1.8, 0.5, 1.5, '#2f7470') + box(0.2, 2.5, 0, 1.8, 4.2, 0.9, '#3f8f8a') + box(0.2, 2.5, 0.9, 0.6, 4.2, 1.1, '#3f8f8a') + box(0.2, 6.7, 0, 1.8, 0.5, 1.5, '#2f7470');
  const pa = iso(1.3, 4.6, 0.9);
  s += placeFeet(renderLowpoly(pullaLying({ open: true }), PAL.lowpoly, { seed: 4 }), pa[0], pa[1] + 6, 88);
  // Tikva, facing left
  const ta = iso(6.9, 1.7);
  s += placeFeet(renderLowpoly(tikvaSide(), PAL.lowpoly, { seed: 8, flip: true }), ta[0], ta[1] + 4, 104);
  // coffee table + dandelions (goal)
  s += box(3.6, 4.4, 0, 2.2, 1.6, 0.85, '#b0784a');
  const fl = iso(4.7, 5.2, 0.85);
  s += poly([[fl[0] - 12, fl[1]], [fl[0] + 12, fl[1]], [fl[0] + 8, fl[1] - 10], [fl[0] - 8, fl[1] - 10]], '#e8e2f0');
  [[-8, -20], [6, -24], [0, -16]].forEach(([dx, dy]) => { const c = [fl[0] + dx, fl[1] + dy]; for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.28; s += poly([c, [c[0] + Math.cos(a) * 7, c[1] + Math.sin(a) * 7], [c[0] + Math.cos(a + 1.05) * 7, c[1] + Math.sin(a + 1.05) * 7]], k % 2 ? '#ffd23f' : '#f5b301'); } });
  const gm = [fl[0], fl[1] - 56];
  s += poly([[gm[0], gm[1] - 14], [gm[0] + 9, gm[1]], [gm[0], gm[1] + 14]], '#5ef2c0') + poly([[gm[0], gm[1] - 14], [gm[0] - 9, gm[1]], [gm[0], gm[1] + 14]], '#2fc79a');
  // footstool front
  s += box(5.4, 6.4, 0, 1.1, 1.1, 0.7, '#e07b4f');
  // Chico sneaking, facing left
  const ca = iso(7.0, 4.6);
  s += placeFeet(renderLowpoly(pigSide('chico'), PAL.lowpoly, { seed: 6, flip: true }), ca[0], ca[1] + 2, 70);
  [[0.5, 0.25], [1.0, 0.55], [1.5, 0.3]].forEach(([d, o]) => { const f = iso(7.0 + d * 0.6, 4.6 + o + d * 0.5); s += poly([[f[0] - 3, f[1]], [f[0] + 3, f[1] - 1], [f[0], f[1] + 3]], '#ffffff', 'fill-opacity=".45"'); });
  // labels
  const lab = (p, t, dy = -10) => `<g transform="translate(${p[0]} ${p[1] + dy})"><rect x="-26" y="-11" width="52" height="20" rx="3" fill="#0e1428" fill-opacity=".75"/><text x="0" y="4" text-anchor="middle" class="lp-tag">${t}</text></g>`;
  s += lab([ta[0] + 6, ta[1] - 88], 'Tikva') + lab([pa[0] - 30, pa[1] + 34], 'Pulla') + lab([gm[0] + 40, gm[1] - 4], 'Voikukat', 0);
  s += '</svg>';
  return s + hud('lowpoly', {
    kicker: 'TEHTÄVÄ 5', title: 'Hiippailu', obj: 'Hae voikukat pöydältä. Tikva ei saa nähdä sinua.',
    portrait: svgOf(headOf(renderLowpoly(pigSide('chico'), PAL.lowpoly, { seed: 6 }))),
    meters: [{ label: 'MELU', value: 0.12, color: '#5ef2c0', note: 'hiljaa' }, { label: 'MAHA', value: 0.34, color: '#ffb44d' }],
    action: 'POMOTA', action2: 'SYÖ', joy: [-16, -12],
  });
}
