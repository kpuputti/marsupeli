// HAHMOT (characters) grid and detail, and the "UUSI TUTTAVUUS!" card shown
// before the first mission with a new pet (storyboard chapter2.js).
import { CHARS, META } from '../missions/meta.js';
import { charArt } from '../art/sprites.js';
import { canvasSlot, esc } from './screens.js';
import { meet } from '../save.js';
import { audio } from '../audio/audio.js';

const isMet = (s, c) => c.met === 0 || s.met.includes(c.id);

// a dark silhouette of the art, for characters not met yet
function shadow(c) {
  const g = c.getContext('2d');
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = '#3e3158';
  g.fillRect(0, 0, c.width, c.height);
  return c;
}

export function charsScreen(screens) {
  const app = screens.app, s = app.save;
  const card = (c) => {
    const got = isMet(s, c);
    const fresh = got && c.met >= 9 && !s.seen[`char:${c.id}`];
    return `<button class="chc${got ? '' : ' locked'}${fresh ? ' new' : ''}" data-char="${c.id}" ${got ? '' : 'aria-disabled="true"'}>
      <span class="cha">${canvasSlot(() => (got ? charArt(c.id, c.id === 'toopertti' ? 1.4 : 1) : shadow(charArt(c.id, c.id === 'toopertti' ? 1.4 : 1))))}</span>
      <b>${got ? esc(c.short) : '? ? ?'}</b><small>${got ? esc(c.sp) : `Tehtävä ${c.met}`}</small>
    </button>`;
  };
  const metN = CHARS.filter((c) => isMet(s, c)).length;
  screens.render(`
    <div class="topnav"><button class="back" data-go="select">◂</button></div>
    <div class="sel-logo">HAHMOT</div>
    <div class="sel-title">${metN} / ${CHARS.length} tavattu</div>
    <div class="chsec">MARSUT</div>
    <div class="chgrid">${CHARS.slice(0, 3).map(card).join('')}</div>
    <div class="chsec">LEMMIKIT JA VIERAAT</div>
    <div class="chgrid">${CHARS.slice(3).map(card).join('')}</div>
    <button class="sel-btn" data-go="select">Takaisin ▸</button>
  `, 'sel chars');
  screens.on('[data-go]', (el) => app.goto(el.dataset.go));
  screens.on('[data-char]', (el) => {
    const c = CHARS.find((x) => x.id === el.dataset.char);
    if (!isMet(s, c)) {
      el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
      screens.toast(`Tavataan tehtävässä ${c.met}.`);
      return;
    }
    app.goto('char', { id: c.id });
  });
}

export function charScreen(screens, { id = 'toto' } = {}) {
  const app = screens.app, s = app.save;
  const list = CHARS.filter((c) => isMet(s, c));
  let i = list.findIndex((c) => c.id === id);
  if (i < 0) i = 0;
  const c = list[i];
  if (!s.seen[`char:${c.id}`] && c.met >= 9) { s.seen[`char:${c.id}`] = true; app.persist(); }
  const prev = list[(i + list.length - 1) % list.length], next = list[(i + 1) % list.length];
  const m = c.met > 0 ? META.find((x) => x.n === c.met) : null;
  const papanat = c.id === 'taco' && s.papanat.total > 0 ? `<dt>PAPANAT</dt><dd>${s.papanat.total} papanaa koko talossa</dd>` : '';
  const big = { toopertti: 3.6, pulla: 1.4, pilli: 2, taika: 1.3 }[c.id] || 1.6;
  screens.render(`
    <div class="topnav"><button class="back" data-go="chars">◂</button></div>
    <div class="sel-logo small">HAHMOT</div>
    <div class="preview char-preview">${canvasSlot(() => charArt(c.id, big), 'big-char')}</div>
    <div class="hatname"><b>${esc(c.name)}</b><small>${esc(c.sp)} · ${esc(c.tag)}</small></div>
    <dl class="chdl">
      <dt>LUONNE</dt><dd>${esc(c.luonne)}</dd>
      <dt>PELISSÄ</dt><dd>${esc(c.peli)}</dd>
      <dt>NÄIN PÄRJÄÄT</dt><dd>${esc(c.vinkki)}</dd>
      ${m ? `<dt>TAVATTU</dt><dd>Tehtävä ${c.met} · ${esc(m.title)}</dd>` : ''}
      ${papanat}
    </dl>
    <div class="chnav"><button class="small-btn" data-id="${prev.id}">◀ ${esc(prev.short)}</button><span>${i + 1} / ${list.length}</span><button class="small-btn" data-id="${next.id}">${esc(next.short)} ▶</button></div>
    <button class="sel-btn" data-go="chars">Takaisin ▸</button>
  `, 'sel chd');
  screens.on('[data-go]', (el) => app.goto(el.dataset.go));
  screens.on('[data-id]', (el) => app.goto('char', { id: el.dataset.id }));
  // swipe left/right to browse
  const el = screens.root.firstElementChild;
  let x0 = null, y0 = 0;
  el.addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = e.clientY; });
  el.addEventListener('pointerup', (e) => {
    if (x0 == null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { audio.play('klik'); app.goto('char', { id: (dx < 0 ? next : prev).id }); }
  });
}

// One card per new pet, then `then()` (the mission starts).
export function friendScreen(screens, { ids = [], then } = {}) {
  const app = screens.app, s = app.save;
  const c = CHARS.find((x) => x.id === ids[0]);
  if (!c) { then?.(); return; }
  screens.render(`
    <div class="friend-pop">
      <div class="m-kicker">UUSI TUTTAVUUS!</div>
      <div class="fp-art">${canvasSlot(() => charArt(c.id, c.id === 'toopertti' ? 3 : c.id === 'pilli' ? 2 : 1.7))}</div>
      <div class="rw-title">${esc(c.short)}</div>
      <div class="fp-sp">${esc(c.sp)} · ${esc(c.tag)}</div>
      <div class="fp-txt">${esc(c.peli)}</div>
      <div class="fp-tip">${esc(c.vinkki)}</div>
      <button class="sel-btn" data-ok>Selvä! ▸</button>
      <div class="fp-foot">Löytyy nyt HAHMOT-sivulta</div>
    </div>
  `, 'sel friend');
  audio.play('hattu');
  screens.on('[data-ok]', () => {
    meet(s, [c.id]);
    app.persist();
    if (ids.length > 1) app.goto('friend', { ids: ids.slice(1), then });
    else then?.();
  });
}
