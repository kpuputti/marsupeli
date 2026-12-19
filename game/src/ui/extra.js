// Hat wardrobe and house map (storyboard: "Hat wardrobe", "House map").
import { MISSIONS } from '../missions/index.js';
import { CAST, ROOM_NAMES } from '../missions/meta.js';
import { HATS, pigFig, pixelCells, PAL } from '../art/figures.js';
import { pigPortrait, hatSprite, heartSprite } from '../art/sprites.js';
import { Pix } from '../art/pix.js';
import { totalHearts, ALL_HEARTS, isUnlocked } from '../save.js';
import { canvasSlot, esc } from './screens.js';
import { audio } from '../audio/audio.js';

export const HAT_ORDER = ['fedora', ...MISSIONS.map((m) => m.hat), 'kulta'];
const PIGS = ['toto', 'chico', 'taco'];

// where each hat comes from
function hatSource(key) {
  if (key === 'fedora') return 'Totolla alusta asti';
  if (key === 'kulta') return `Kaikki ${ALL_HEARTS} sydäntä`;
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
  const slots = HAT_ORDER.map((k, i) => {
    const got = s.hats.includes(k);
    const hint = k === 'kulta' ? `${ALL_HEARTS}♥` : `T${i}`;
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
    <div class="hatnote">Kaikki ${ALL_HEARTS} ${canvasSlot(() => heartSprite(), 'heart h12')} = Kultainen kunniahattu${s.hats.includes('kulta') ? ' ✓' : ` (${total}/${ALL_HEARTS})`}</div>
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
// Rooms on the map (game px, 120 wide): which save room each box opens.
const MAP_ROOMS = [
  { id: 'makuuhuone', x: 4, y: 46, w: 54, h: 46, floor: '#9cc7c6', seam: '#86b3b2' },
  { id: 'lastenhuone', x: 56, y: 46, w: 60, h: 46, floor: '#7d9fd6', seam: '#6c8cc2' },
  { id: 'olohuone', x: 4, y: 90, w: 68, h: 58, floor: '#d4a66d', seam: '#c99a63' },
  { id: 'keittio', x: 70, y: 90, w: 46, h: 58, floor: '#efe3c8', seam: '#d9c79f' },
  { id: 'eteinen', x: 4, y: 146, w: 50, h: 30, floor: '#b4744a', seam: '#a8693d' },
  { id: 'sauna', x: 52, y: 146, w: 64, h: 30, floor: '#c78755', seam: '#a8693d' },
  { id: 'piha', x: 4, y: 176, w: 112, h: 32, floor: '#6cbf4a', seam: '#62b244' },
];
const MAP_H = 212;

function drawMap(s, nextRoom) {
  const P = new Pix(120, MAP_H, '#1b1630');
  for (let y = 0; y < MAP_H; y += 6) for (let x = (y / 6) % 2 ? 3 : 0; x < 120; x += 6) P.set(x, y, '#2a2350');
  const W = '#0b0a14';
  // roof
  const roofOpen = s.rooms.includes('talo');
  P.poly([[2, 46], [60, 8], [118, 46]], W);
  P.poly([[8, 44], [60, 12], [112, 44]], roofOpen ? '#b4553f' : '#3e3158');
  if (roofOpen) for (let y = 18; y < 44; y += 4) P.rect(60 - (y - 12) * 1.6, y, (y - 12) * 3.2, 1, '#9e4433');
  P.rect(52, 26, 16, 12, roofOpen ? '#ffe9a6' : '#2a2350'); P.rect(59, 26, 2, 12, W); P.rect(52, 31, 16, 2, W);
  for (const r of MAP_ROOMS) {
    const open = s.rooms.includes(r.id);
    if (r.id === 'piha') {
      P.rect(r.x, r.y, r.w, r.h, open ? '#4f9a3c' : '#2f3a3a');
      if (open) for (let y = r.y + 2; y < r.y + r.h; y += 4) for (let x = r.x + 2 + (y % 8 ? 2 : 0); x < r.x + r.w; x += 4) P.set(x, y, '#3f7f2f');
      else for (let y = r.y + 2; y < r.y + r.h - 1; y += 2) for (let x = r.x + 1 + (y % 4 ? 1 : 0); x < r.x + r.w - 1; x += 2) P.set(x, y, '#263030');
      P.rect(r.x, r.y, r.w, 2, W);
      continue;
    }
    P.rect(r.x, r.y, r.w, r.h, W);
    if (open) { P.rect(r.x + 2, r.y + 2, r.w - 4, r.h - 4, r.floor); for (let j = r.y + 6; j < r.y + r.h - 2; j += 5) P.rect(r.x + 2, j, r.w - 4, 1, r.seam); }
    else { P.rect(r.x + 2, r.y + 2, r.w - 4, r.h - 4, '#2a2350'); for (let j = r.y + 2; j < r.y + r.h - 2; j += 2) for (let i = r.x + 2 + (j % 4 ? 1 : 0); i < r.x + r.w - 2; i += 2) P.set(i, j, '#241e45'); }
  }
  const door = (x, y, w, h) => P.rect(x, y, w, h, '#c99a63');
  door(30, 90, 10, 2); door(84, 90, 10, 2); door(70, 112, 2, 12); door(56, 60, 2, 12); door(24, 146, 10, 2); door(80, 146, 10, 2); door(20, 176, 10, 2);
  // furniture hints in open rooms
  const has = (id) => s.rooms.includes(id);
  if (has('lastenhuone')) { P.rect(60, 50, 16, 20, '#d9584a'); P.rect(60, 50, 16, 4, '#f1ece2'); P.rect(98, 78, 14, 10, '#e9b949'); }
  if (has('olohuone')) { P.rect(10, 96, 30, 9, '#3d6b4f'); P.rect(10, 96, 30, 3, '#4f8a63'); P.ellipse(30, 126, 15, 7, '#4f78b8'); }
  if (has('keittio')) { P.rect(72, 92, 42, 7, '#4f9a7a'); P.rect(102, 92, 12, 18, '#d6d0e6'); }
  if (has('makuuhuone')) { P.rect(30, 50, 24, 22, '#f6f0e0'); P.rect(30, 58, 24, 14, '#f2c14e'); P.ellipse(16, 70, 6, 6, '#23305a'); }
  if (has('eteinen')) { P.rect(28, 150, 22, 6, '#5b3519'); P.rect(8, 150, 12, 22, '#4f78b8'); }
  if (has('sauna')) { P.rect(56, 150, 12, 14, '#3a3358'); P.rect(72, 150, 40, 10, '#e0a273'); }
  if (has('piha')) { P.ellipse(96, 192, 9, 7, '#3f7f2f'); [[20, 188], [40, 196], [64, 186]].forEach(([x, y]) => P.ellipse(x, y, 2, 2, '#ffd23f')); }
  // the cage in the living room
  P.rect(58, 128, 10, 8, '#8a8499'); for (let x = 59; x < 68; x += 2) P.rect(x, 128, 1, 8, '#d6d0e6'); P.rect(58, 134, 10, 2, '#f4d58d');
  // the secret under the sofa, dotted
  if (has('sohvanalus')) for (let x = 10; x < 40; x += 3) P.set(x, 106, '#ffe14d');
  // locks on closed rooms
  const lock = (cx, cy) => { P.rect(cx - 3, cy - 5, 6, 3, '#8a74b3'); P.rect(cx - 2, cy - 4, 4, 2, '#2a2350'); P.rect(cx - 4, cy - 2, 8, 6, '#8a74b3'); P.set(cx, cy, '#2a2350'); P.set(cx, cy + 1, '#2a2350'); };
  for (const r of MAP_ROOMS) if (!s.rooms.includes(r.id)) lock(r.x + r.w / 2, r.y + r.h / 2 - 4);
  if (!roofOpen) lock(60, 34);
  // the next mission's pig
  if (nextRoom) {
    const r = MAP_ROOMS.find((x) => x.id === nextRoom.room);
    const m = nextRoom.mission;
    const pig = m.pig === 'all' || m.pig === 'any' ? s.lastPig : m.pig;
    const cells = pixelCells(pigFig(pig, s.wearing[pig]), PAL.pixel, 14);
    const at = r ? [r.x + r.w - 12, r.y + r.h - 4] : nextRoom.room === 'talo' ? [76, 44] : [60, 140];
    if (nextRoom.room === 'sohvanalus') { at[0] = 30; at[1] = 112; }
    P.feet(cells, at[0], at[1]);
  }
  return P.toCanvas();
}

export function mapScreen(screens) {
  const app = screens.app, s = app.save;
  const next = MISSIONS.find((m, i) => isUnlocked(s, MISSIONS, i) && !s.hearts[m.id]);
  const open = MAP_ROOMS.filter((r) => s.rooms.includes(r.id)).length + (s.rooms.includes('talo') ? 1 : 0) + (s.rooms.includes('sohvanalus') ? 1 : 0);
  const count = MAP_ROOMS.length + 2;
  const pct = (v, of) => `${(v / of) * 100}%`;
  const roomBtn = (id, x, y, w, h) => {
    const unlocked = s.rooms.includes(id);
    const hearts = MISSIONS.filter((m) => m.room === id).map((m) => s.hearts[m.id] || 0)[0];
    const mission = MISSIONS.find((m) => m.room === id);
    return `<button class="map-room${unlocked ? ' open' : ''}${next?.room === id ? ' next' : ''}" data-room="${id}" style="left:${pct(x, 120)};top:${pct(y, MAP_H)};width:${pct(w, 120)};height:${pct(h, MAP_H)}" aria-label="${ROOM_NAMES[id]}">
      <span class="mr-name">${ROOM_NAMES[id]}</span>
      ${mission && unlocked && hearts ? `<span class="mr-hearts">${'♥'.repeat(hearts)}<i>${'♥'.repeat(3 - hearts)}</i></span>` : ''}
      ${next?.room === id ? '<span class="mr-next">!</span>' : ''}
    </button>`;
  };
  const buttons = [
    ...MAP_ROOMS.map((r) => roomBtn(r.id, r.x, r.y, r.w, r.h)),
    roomBtn('sohvanalus', 6, 98, 40, 14),
    roomBtn('talo', 36, 18, 48, 26),
  ].join('');
  screens.render(`
    <div class="topnav"><button class="back" data-go="select">◂</button><span class="total">${canvasSlot(() => heartSprite())} ${totalHearts(s)}/${ALL_HEARTS}</span></div>
    <div class="mission map-head"><div class="m-kicker">TALO</div><div class="m-title">${open} / ${count} aluetta auki</div><div class="m-obj">Napauta avointa huonetta ja kuljeskele vapaasti.</div></div>
    <div class="map-wrap"><span class="map-cv">${canvasSlot(() => drawMap(s, next ? { room: next.room, mission: next } : null), 'map')}</span>${buttons}</div>
    ${next ? `<button class="sel-btn" data-next="${next.id}">Tehtävä ${next.n} ▸</button>` : '<button class="sel-btn" data-go="missions">Tehtävät ▸</button>'}
  `, 'sel map-screen');
  screens.on('[data-go]', (el) => app.goto(el.dataset.go));
  screens.on('[data-next]', (el) => app.goto('intro', { i: MISSIONS.findIndex((m) => m.id === el.dataset.next) }));
  screens.on('[data-room]', (el) => {
    const id = el.dataset.room;
    if (!s.rooms.includes(id)) {
      const m = MISSIONS.find((x) => x.opens === id);
      screens.toast(m ? `Lukittu. Avautuu tehtävästä ${m.n}: ${m.title}.` : 'Lukittu.');
      return;
    }
    app.roam(id);
  });
}
