// Hat wardrobe and house map (storyboard: "Hat wardrobe", "House map").
import { MISSIONS } from '../missions/index.js';
import { CAST, ROOM_NAMES, GOLD_HEARTS, PAPANA_CROWN, opensOf } from '../missions/meta.js';
import { HATS, pigFig, pixelCells, PAL } from '../art/figures.js';
import { pigPortrait, hatSprite, heartSprite } from '../art/sprites.js';
import { Pix } from '../art/pix.js';
import { totalHearts, ALL_HEARTS, isUnlocked } from '../save.js';
import { ROOMS } from '../world/rooms/index.js';
import { canvasSlot, esc } from './screens.js';
import { audio } from '../audio/audio.js';

// chapter 1 hats, the golden hat, chapter 2 hats, the golden star (19), and the secret crown when found
export const HAT_ORDER = ['fedora', ...MISSIONS.filter((m) => m.ch === 1).map((m) => m.hat), 'kulta', ...MISSIONS.filter((m) => m.ch === 2).map((m) => m.hat), 'tahti'];
const PIGS = ['toto', 'chico', 'taco'];

// where each hat comes from
function hatSource(key) {
  if (key === 'fedora') return 'Totolla alusta asti';
  if (key === 'kulta') return `${GOLD_HEARTS} sydäntä`;
  if (key === 'tahti') return `Kaikki ${ALL_HEARTS} sydäntä`;
  if (key === 'papanakruunu') return `${PAPANA_CROWN} papanaa!`;
  const m = MISSIONS.find((x) => x.hat === key);
  return m ? `${m.title} · tehtävä ${m.n}` : '';
}

export function wardrobeScreen(screens, params = {}) {
  const app = screens.app, s = app.save;
  const who = params.pig || screens.wardrobePig || s.lastPig || 'toto';
  screens.wardrobePig = who;
  const worn = s.wearing[who] ?? null;
  const shown = params.preview !== undefined ? params.preview : worn;
  const tabs = PIGS.map((n) => `<button class="tab${n === who ? ' on' : ''}" data-pig="${n}">${CAST[n].name}</button>`).join('');
  const order = s.hats.includes('papanakruunu') ? [...HAT_ORDER, 'papanakruunu'] : HAT_ORDER;
  const slots = order.map((k) => {
    const got = s.hats.includes(k);
    const hint = k === 'kulta' ? `${GOLD_HEARTS}♥` : k === 'tahti' ? `${ALL_HEARTS}♥` : `T${MISSIONS.find((m) => m.hat === k)?.n}`;
    return `<button class="hs${k === worn ? ' on' : ''}${got ? '' : ' locked'}" data-hat="${k}" ${got ? '' : 'aria-disabled="true"'} aria-label="${got ? esc(HATS[k].fi) : 'lukittu'}">${got ? canvasSlot(() => hatSprite(k), 'hat') : `<b>?</b><small>${hint}</small>`}</button>`;
  }).join('');
  const total = totalHearts(s);
  screens.render(`
    <div class="topnav"><button class="back" data-go="select">◂</button><span class="total">${canvasSlot(() => heartSprite())} ${total}/${ALL_HEARTS}</span></div>
    <div class="sel-logo small">HATTUKAAPPI</div>
    <div class="sel-title">Kuka pukeutuu?</div>
    <div class="tabs">${tabs}</div>
    <div class="preview">${canvasSlot(() => pigPortrait(who, shown, 40), 'big-pig')}<span class="spk s1">+</span><span class="spk s2">+</span></div>
    <div class="hatname"><b>${shown ? esc(HATS[shown].fi) : 'Ei hattua'}</b><small>${shown ? esc(hatSource(shown)) : 'Napauta hattua, niin se menee päähän.'}</small></div>
    <div class="hatgrid">${slots}</div>
    <div class="hatnote">${GOLD_HEARTS} ${canvasSlot(() => heartSprite(), 'heart h12')} = Kultainen kunniahattu${s.hats.includes('kulta') ? ' ✓' : ` (${total}/${GOLD_HEARTS})`}</div><div class="hatnote">${ALL_HEARTS} ${canvasSlot(() => heartSprite(), 'heart h12')} = Kultainen joulutähti${s.hats.includes('tahti') ? ' ✓' : ` (${total}/${ALL_HEARTS})`}</div>
    <button class="sel-btn" data-go="select">Valmis ▸</button>
  `, 'sel wardrobe');
  screens.on('[data-go]', (el) => app.goto(el.dataset.go));
  screens.on('[data-pig]', (el) => wardrobeScreen(screens, { pig: el.dataset.pig }));
  screens.on('[data-hat]', (el) => {
    const k = el.dataset.hat;
    if (!s.hats.includes(k)) {
      el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
      return;
    }
    // tap the worn hat again to take it off
    s.wearing[who] = s.wearing[who] === k ? null : k;
    app.persist();
    if (s.wearing[who]) audio.play('hattu');
    wardrobeScreen(screens, { pig: who });
  });
}

// ---------- house map ----------
// House map v2 (storyboard chapter2.js houseMap2): the attic in the roof, the
// upper floor, the ground floor, the cellar under the house, and outside the
// garage, the front yard and the back garden. Game px, 120 wide.
const MAP_ROOMS = [
  { id: 'ullakko', x: 36, y: 46, w: 48, h: 18, floor: '#8a6a4a', seam: '#7a5c3e' },
  { id: 'makuuhuone', x: 4, y: 64, w: 40, h: 30, floor: '#9cc7c6', seam: '#86b3b2' },
  { id: 'lastenhuone', x: 42, y: 64, w: 38, h: 30, floor: '#7d9fd6', seam: '#6c8cc2' },
  { id: 'tyohuone', x: 78, y: 64, w: 38, h: 30, floor: '#c4a878', seam: '#b0956a' },
  { id: 'olohuone', x: 4, y: 92, w: 50, h: 36, floor: '#d4a66d', seam: '#c99a63' },
  { id: 'keittio', x: 52, y: 92, w: 36, h: 36, floor: '#efe3c8', seam: '#d9c79f' },
  { id: 'lasikuisti', x: 86, y: 92, w: 30, h: 36, floor: '#cfe6ef', seam: '#9cc3d6', glass: true },
  { id: 'eteinen', x: 4, y: 126, w: 38, h: 24, floor: '#a8754f', seam: '#966843' },
  { id: 'kylpyhuone', x: 40, y: 126, w: 38, h: 24, floor: '#bfe3e8', seam: '#a7cfd6' },
  { id: 'sauna', x: 76, y: 126, w: 40, h: 24, floor: '#e0a273', seam: '#cf9264' },
  { id: 'kellari', x: 28, y: 152, w: 64, h: 16, floor: '#6b5a4a', seam: '#5b4a3c' },
  { id: 'autotalli', x: 4, y: 174, w: 34, h: 24, floor: '#8a8499', seam: '#77718a' },
  { id: 'etupiha', x: 40, y: 174, w: 76, h: 24, floor: '#f4f8fc', seam: '#dbe5f0', yard: true },
  { id: 'piha', x: 4, y: 200, w: 112, h: 22, floor: '#4f9a3c', seam: '#3f7f2f', yard: true },
];
// buttons that sit on top of other art: under the sofa, the whole house (roof), the Christmas house (the tree)
const EXTRA_BTNS = [
  { id: 'sohvanalus', x: 6, y: 96, w: 30, h: 12 },
  { id: 'talo', x: 44, y: 26, w: 32, h: 20 },
  { id: 'joulutalo', x: 0, y: 18, w: 26, h: 40 },
];
// the canvas starts at y = MAP_TOP (empty sky above the tree is cut off)
const MAP_TOP = 16, MAP_H = 210;

function drawMap(s, nextRoom) {
  const P = new Pix(120, MAP_H, '#1b1630', 0, MAP_TOP);
  for (let y = MAP_TOP; y < MAP_TOP + MAP_H; y += 6) for (let x = (y / 6) % 2 ? 3 : 0; x < 120; x += 6) P.set(x, y, '#2a2350');
  const W = '#0b0a14';
  const has = (id) => s.rooms.includes(id);
  const winter = has('lasikuisti') || has('joulutalo');
  const locked = (x, y, w, h) => { P.rect(x + 2, y + 2, w - 4, h - 4, '#2a2350'); for (let j = y + 2; j < y + h - 2; j += 2) for (let i = x + 2 + (j % 4 ? 1 : 0); i < x + w - 2; i += 2) P.set(i, j, '#241e45'); };
  const lock = (cx, cy) => { cx = Math.round(cx); cy = Math.round(cy); P.rect(cx - 3, cy - 5, 6, 3, '#8a74b3'); P.rect(cx - 2, cy - 4, 4, 2, '#2a2350'); P.rect(cx - 4, cy - 2, 8, 6, '#8a74b3'); P.set(cx, cy, '#2a2350'); P.set(cx, cy + 1, '#2a2350'); };
  // roof (the whole house), with the attic inside
  const roofOpen = has('talo');
  P.poly([[2, 66], [60, 26], [118, 66]], W);
  P.poly([[8, 64], [60, 30], [112, 64]], roofOpen ? '#b4553f' : '#3e3158');
  for (let y = 36; y < 64; y += 4) P.rect(60 - (y - 30) * 1.55, y, (y - 30) * 3.1, 1, roofOpen ? '#9e4433' : '#352a4e');
  if (winter) for (let x = 6; x < 114; x++) { const y = Math.round(27 + Math.abs(60 - x) * 0.69); P.set(x, y, '#eef4fb'); P.set(x, y + 1, '#eef4fb'); }
  if (!roofOpen) lock(60, 40);
  // the Christmas tree next to the house: the decorated house after the finale
  if (winter) {
    const lit = has('joulutalo');
    [[13, 26, 6, 34], [13, 32, 9, 44], [13, 38, 11, 54]].forEach(([cx, top, hw, bot]) => P.poly([[cx - hw, bot], [cx, top], [cx + hw, bot]], lit ? '#2f6b3a' : '#2a3a3a'));
    P.rect(12, 54, 3, 4, '#5b3519');
    if (lit) { [[11, 36], [15, 41], [9, 47], [17, 50], [13, 45]].forEach(([x, y], i) => P.set(x, y, ['#ff5d5d', '#ffe14d', '#7fe0ff', '#ff8fb1', '#ffe14d'][i])); P.rect(12, 24, 3, 3, '#ffe14d'); }
    else lock(13, 46);
  }
  // ground under the house, and outside
  P.rect(0, 150, 120, 20, '#3a2b22'); for (let i = 0; i < 40; i++) P.set((i * 37) % 120, 152 + ((i * 13) % 16), '#4a382c');
  P.rect(0, 170, 120, 56, winter ? '#e9f0f8' : '#5a9a48');
  for (let i = 0; i < 90; i++) P.set((i * 29) % 120, 172 + ((i * 17) % 52), winter ? '#d3dfec' : '#4f8a3e');
  P.rect(0, 170, 120, 1, winter ? '#b9c8da' : '#3f7f2f');
  for (const r of MAP_ROOMS) {
    const open = has(r.id);
    if (r.id === 'piha') {
      if (open && winter) {
        P.rect(r.x, r.y, r.w, r.h, '#dfe9f3'); for (let x = r.x; x < r.x + r.w; x += 5) P.rect(x, r.y, 2, 3, '#f1ece2');
        [[20, 210], [44, 214], [96, 208]].forEach(([x, y]) => { P.ellipse(x, y, 6, 3, '#4f9a3c'); P.ellipse(x, y - 1, 6, 2, '#ffffff'); });
      } else if (open) {
        P.rect(r.x, r.y, r.w, r.h, '#4f9a3c');
        for (let y = r.y + 2; y < r.y + r.h; y += 4) for (let x = r.x + 2 + (y % 8 ? 2 : 0); x < r.x + r.w; x += 4) P.set(x, y, '#3f7f2f');
        P.ellipse(96, 210, 9, 6, '#3f7f2f'); [[20, 208], [40, 214], [64, 206]].forEach(([x, y]) => P.ellipse(x, y, 2, 2, '#ffd23f'));
      } else { P.rect(r.x, r.y, r.w, r.h, '#2f3a3a'); for (let y = r.y + 2; y < r.y + r.h - 1; y += 2) for (let x = r.x + 1 + (y % 4 ? 1 : 0); x < r.x + r.w - 1; x += 2) P.set(x, y, '#263030'); }
      continue;
    }
    if (r.yard) {
      if (open) {
        P.rect(r.x, r.y, r.w, r.h, '#f4f8fc');
        for (let y = r.y; y < r.y + r.h; y++) P.rect(Math.round(74 + Math.sin((y - r.y) / 5) * 4), y, 6, 1, '#dbe5f0');
        P.ellipse(100, 186, 5, 5, '#ffffff'); P.ellipse(100, 180, 4, 3, '#ffffff'); P.set(104, 180, '#f08a2c'); P.rect(100, 186, 1, 1, '#c8d6e6');
      } else { P.rect(r.x, r.y, r.w, r.h, '#3e3158'); locked(r.x, r.y, r.w, r.h); }
      continue;
    }
    P.rect(r.x, r.y, r.w, r.h, W);
    if (open && r.glass) {
      P.rect(r.x + 2, r.y + 2, r.w - 4, r.h - 4, r.floor);
      for (let x = r.x + 2; x < r.x + r.w - 2; x += 7) P.rect(x, r.y + 2, 1, r.h - 4, r.seam);
      for (let y = r.y + 2; y < r.y + r.h - 2; y += 8) P.rect(r.x + 2, y, r.w - 4, 1, r.seam);
    } else if (open) { P.rect(r.x + 2, r.y + 2, r.w - 4, r.h - 4, r.floor); for (let j = r.y + 6; j < r.y + r.h - 2; j += 5) P.rect(r.x + 2, j, r.w - 4, 1, r.seam); }
    else locked(r.x, r.y, r.w, r.h);
  }
  const door = (x, y, w, h) => P.rect(x, y, w, h, '#c99a63');
  door(20, 92, 10, 2); door(58, 92, 10, 2); door(94, 92, 10, 2); door(52, 104, 2, 10); door(86, 104, 2, 10); door(18, 126, 10, 2); door(54, 126, 10, 2); door(18, 150, 8, 2);
  // furniture hints in open rooms
  if (has('olohuone')) { P.rect(10, 96, 26, 7, '#3d6b4f'); P.rect(10, 96, 26, 2, '#4f8a63'); P.ellipse(28, 116, 12, 5, '#4f78b8'); }
  if (has('keittio')) { P.rect(54, 94, 32, 5, '#4f9a7a'); P.rect(76, 94, 10, 14, '#d6d0e6'); }
  if (has('lastenhuone')) { P.rect(48, 68, 12, 14, '#d9584a'); P.rect(48, 68, 12, 3, '#f1ece2'); P.rect(68, 84, 10, 7, '#e9b949'); }
  if (has('makuuhuone')) { P.rect(10, 68, 18, 14, '#f6f0e0'); P.rect(10, 74, 18, 8, '#f2c14e'); P.ellipse(36, 86, 4, 4, '#23305a'); }
  if (has('tyohuone')) { P.rect(96, 68, 18, 6, '#7a4a2a'); P.rect(80, 68, 8, 18, '#5b3519'); }
  if (has('eteinen')) { P.rect(22, 130, 16, 5, '#5b3519'); P.rect(8, 130, 8, 16, '#4f78b8'); }
  if (has('kylpyhuone')) { P.rect(44, 130, 20, 8, '#ffffff'); P.rect(45, 131, 18, 6, '#9fd8f5'); }
  if (has('sauna')) { P.rect(80, 130, 10, 12, '#3a3358'); P.rect(96, 130, 18, 8, '#c78755'); }
  if (has('kellari')) { [[36, 156], [50, 156], [64, 156]].forEach(([x, y]) => { P.rect(x, y, 10, 6, '#c9a15a'); P.set(x + 3, y + 1, '#f08a2c'); P.set(x + 6, y + 1, '#f08a2c'); }); P.rect(80, 154, 8, 1, '#c78755'); }
  if (has('autotalli')) { P.rect(8, 180, 20, 9, '#4f78b8'); P.rect(10, 178, 14, 3, '#8fb0e6'); P.ellipse(12, 189, 2, 2, W); P.ellipse(24, 189, 2, 2, W); }
  if (has('ullakko')) { P.rect(40, 54, 8, 6, '#c49a6c'); P.rect(70, 52, 10, 8, '#a8754f'); P.rect(56, 48, 8, 2, '#dfe9f3'); }
  // the cage in the living room
  P.rect(40, 116, 10, 8, '#8a8499'); for (let x = 41; x < 50; x += 2) P.rect(x, 116, 1, 8, '#d6d0e6'); P.rect(40, 122, 10, 2, '#f4d58d');
  // the secret under the sofa, dotted
  if (has('sohvanalus')) for (let x = 8; x < 36; x += 3) P.set(x, 106, '#ffe14d');
  for (const r of MAP_ROOMS) if (!has(r.id)) lock(r.x + r.w / 2, r.y + r.h / 2 - 2);
  // the next mission's pig
  if (nextRoom) {
    const r = MAP_ROOMS.find((x) => x.id === nextRoom.room);
    const m = nextRoom.mission;
    const pig = m.pig === 'all' || m.pig === 'any' ? s.lastPig : m.pig;
    const cells = pixelCells(pigFig(pig, s.wearing[pig]), PAL.pixel, 14);
    const at = r ? [r.x + r.w - 12, r.y + r.h - 4] : nextRoom.room === 'talo' ? [76, 52] : nextRoom.room === 'joulutalo' ? [30, 60] : [60, 140];
    if (nextRoom.room === 'sohvanalus') { at[0] = 30; at[1] = 112; }
    P.feet(cells, at[0], at[1]);
  }
  return P.toCanvas();
}

export function mapScreen(screens) {
  const app = screens.app, s = app.save;
  const next = MISSIONS.find((m, i) => isUnlocked(s, MISSIONS, i) && !s.hearts[m.id]);
  const all = [...MAP_ROOMS, ...EXTRA_BTNS];
  const open = all.filter((r) => s.rooms.includes(r.id)).length;
  const pct = (v, of) => `${(v / of) * 100}%`;
  const roomBtn = (id, x, y, w, h) => {
    const unlocked = s.rooms.includes(id);
    const mission = MISSIONS.find((m) => m.room === id);
    const hearts = mission ? s.hearts[mission.id] || 0 : 0;
    const name = id === 'piha' && (s.rooms.includes('lasikuisti') || s.rooms.includes('joulutalo')) ? 'Piha (talvi)' : id === 'joulutalo' ? 'Joulu' : ROOM_NAMES[id];
    return `<button class="map-room${unlocked ? ' open' : ''}${next?.room === id ? ' next' : ''}" data-room="${id}" style="left:${pct(x, 120)};top:${pct(y - MAP_TOP, MAP_H)};width:${pct(w, 120)};height:${pct(h, MAP_H)}" aria-label="${ROOM_NAMES[id]}">
      <span class="mr-name">${name}</span>
      ${mission && unlocked && hearts ? `<span class="mr-hearts">${'♥'.repeat(hearts)}<i>${'♥'.repeat(3 - hearts)}</i></span>` : ''}
      ${next?.room === id ? '<span class="mr-next">!</span>' : ''}
      ${unlocked && s.papanat.rooms[id] ? `<span class="mr-pap" title="papanaennätys">${s.papanat.rooms[id]}</span>` : ''}
    </button>`;
  };
  const buttons = all.map((r) => roomBtn(r.id, r.x, r.y, r.w, r.h)).join('');
  const ch2 = s.rooms.includes('lasikuisti');
  screens.render(`
    <div class="topnav"><button class="back" data-go="select">◂</button><span class="total">${canvasSlot(() => heartSprite())} ${totalHearts(s)}/${ALL_HEARTS}</span></div>
    <div class="mission map-head"><div class="m-kicker">TALO${ch2 ? ' · LUKU 2' : ''}</div><div class="m-title">${open} / ${all.length} aluetta auki</div><div class="m-obj">Napauta avointa huonetta ja kuljeskele vapaasti.</div></div>
    <div class="map-wrap"><span class="map-cv">${canvasSlot(() => drawMap(s, next ? { room: next.room, mission: next } : null), 'map')}</span>${buttons}</div>
    ${next ? `<button class="sel-btn" data-next="${next.id}">Tehtävä ${next.n} ▸</button>` : '<button class="sel-btn" data-go="missions">Tehtävät ▸</button>'}
  `, 'sel map-screen');
  screens.on('[data-go]', (el) => app.goto(el.dataset.go));
  screens.on('[data-next]', (el) => app.goto('intro', { i: MISSIONS.findIndex((m) => m.id === el.dataset.next) }));
  screens.on('[data-room]', (el) => {
    const id = el.dataset.room;
    if (!s.rooms.includes(id)) {
      const m = MISSIONS.find((x) => opensOf(x).includes(id));
      screens.toast(m ? `Lukittu. Avautuu tehtävästä ${m.n}: ${m.title}.` : 'Lukittu.');
      return;
    }
    if (!ROOMS[id]) { screens.toast('Tämä paikka on vielä tekeillä!'); return; }
    app.roam(id);
  });
}
