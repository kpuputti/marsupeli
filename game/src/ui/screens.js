// Menu screens (DOM over the canvas), styled like the storyboard's pixel screens.
import { MISSIONS } from '../missions/index.js';
import { CAST, STATS, ROOM_NAMES, CHAPTERS } from '../missions/meta.js';
import { HATS } from '../art/figures.js';
import { pigPortrait, pigHead, hatSprite, heartSprite } from '../art/sprites.js';
import { isUnlocked, totalHearts, ALL_HEARTS, reset as resetSave, newFriends } from '../save.js';
import { drawReward, rewardTexts } from './rewardScene.js';
import { fmt } from './hud.js';
import { audio } from '../audio/audio.js';
import { HAT_ORDER, wardrobeScreen, mapScreen } from './extra.js';
import { charsScreen, charScreen, friendScreen } from './chars.js';

const PIGS = ['toto', 'chico', 'taco'];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// small helpers that return HTML strings with canvases filled in afterwards
let slotId = 0;
const slots = new Map();
function canvasSlot(make, cls = '') {
  const id = `cv${++slotId}`;
  slots.set(id, make);
  return `<span class="cv ${cls}" data-cv="${id}"></span>`;
}
function fillSlots(root) {
  root.querySelectorAll('[data-cv]').forEach((el) => {
    const make = slots.get(el.dataset.cv);
    slots.delete(el.dataset.cv);
    if (make) el.replaceChildren(copyCanvas(make()));
  });
}
// cached sprites are shared, so each place on screen gets its own copy
export function copyCanvas(c) {
  const d = document.createElement('canvas');
  d.width = c.width; d.height = c.height;
  d.getContext('2d').drawImage(c, 0, 0);
  return d;
}
const heartsHtml = (n, size = 14) => [0, 1, 2].map((i) => canvasSlot(() => heartSprite(i < n ? '#ff5d8f' : '#3a3358'), `heart h${size}`)).join('');
export { canvasSlot, fillSlots, heartsHtml, esc };

export class Screens {
  constructor(app) {
    this.app = app;
    this.root = app.uiEl;
    this.animate = null;
    this.name = null;
  }

  clear() { this.root.innerHTML = ''; this.animate = null; this.name = null; }

  render(html, cls = '') {
    this.root.innerHTML = `<div class="screen ${cls}">${html}</div>`;
    fillSlots(this.root);
    return this.root.firstElementChild;
  }

  // a short message at the bottom of the screen
  toast(text) {
    // one at a time: a new one replaces the old (they'd overlap)
    for (const old of this.root.querySelectorAll('.toast')) old.remove();
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = text;
    this.root.appendChild(t);
    setTimeout(() => t.remove(), 2400);
  }

  on(sel, fn) {
    this.root.querySelectorAll(sel).forEach((el) => el.addEventListener('click', (e) => { audio.play('klik'); fn(el, e); }));
  }

  show(name, params = {}) {
    this.animate = null;
    this.name = name;
    const fn = this[`show_${name}`];
    if (fn) fn.call(this, params);
    this.app.canvas.style.visibility = ['play', 'reward', 'pause', 'lost'].includes(name) ? 'visible' : 'hidden';
  }

  // ---------- select ----------
  show_select() {
    const app = this.app, s = app.save;
    const cards = PIGS.map((n) => {
      const c = CAST[n];
      const pips = (k) => [0, 1, 2].map((i) => `<i class="${i < k ? 'on' : ''}"></i>`).join('');
      return `<button class="card${s.lastPig === n ? ' on' : ''}" data-pig="${n}">
        <span class="card-art">${canvasSlot(() => pigPortrait(n, s.wearing[n], 30))}</span>
        <span class="card-info">
          <span class="card-name">${c.name}${c.nick ? ` <span>”${c.nick}”</span>` : ''}</span>
          <span class="card-tag">${c.tag}</span>
          <span class="card-ab"><b>${c.ab}</b> ${c.abTxt}</span>
          <span class="card-warn">${c.warn}</span>
          <span class="stats">${STATS.map((st, i) => `<span><span>${st}</span><em>${pips(c.stats[i])}</em></span>`).join('')}</span>
        </span>
      </button>`;
    }).join('');
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    const showA2hs = !standalone && !s.seen.a2hsClosed;
    this.render(`
      <div class="corner-btns"><button class="icon-btn" data-go="settings" aria-label="Asetukset">⚙</button></div>
      <div class="sel-logo">PUIPULAT</div>
      <div class="sel-title">Valitse marsu</div>
      <div class="cards">${cards}</div>
      <div class="row-btns three"><button class="small-btn" data-go="wardrobe">Hattukaappi</button><button class="small-btn" data-go="map">Talo</button><button class="small-btn" data-go="chars">Hahmot</button></div>
      <button class="sel-btn" data-go="missions">Aloita seikkailu ▸</button>
      ${showA2hs ? `<div class="a2hs"><button class="x" aria-label="Sulje">×</button><b>Vinkki:</b> Lisää peli Koti-valikkoon, niin edistyminen säilyy varmasti. Paina <span class="share">⎙</span> Jaa ja valitse <b>Lisää Koti-valikkoon</b>.</div>` : ''}
    `, 'sel select-screen');
    this.on('[data-pig]', (el) => {
      s.lastPig = el.dataset.pig;
      app.persist();
      this.root.querySelectorAll('.card').forEach((c) => c.classList.toggle('on', c === el));
      audio.play('wheek');
    });
    this.on('[data-go]', (el) => app.goto(el.dataset.go));
    this.on('.a2hs .x', () => { s.seen.a2hsClosed = true; app.persist(); this.root.querySelector('.a2hs')?.remove(); });
  }

  // ---------- mission list ----------
  // Two chapter tabs. Opens on the chapter with the next mission to play.
  show_missions({ ch } = {}) {
    const app = this.app, s = app.save;
    const nextI = MISSIONS.findIndex((m, i) => isUnlocked(s, MISSIONS, i) && !s.hearts[m.id]);
    const ch2open = isUnlocked(s, MISSIONS, CHAPTERS[1].first - 1);
    // the tab picked last is remembered until the next mission to play
    // changes (a win, starting over): then the list opens where that is
    const remembered = this.missionTab?.next === nextI ? this.missionTab.ch : null;
    if (!ch) ch = remembered || (nextI >= 0 ? MISSIONS[nextI].ch : ch2open ? 2 : 1);
    this.missionTab = { ch, next: nextI };
    const pips = (d) => `<small class="dif">${'●'.repeat(d)}${'○'.repeat(5 - d)}</small>`;
    const rows = MISSIONS.map((m, i) => {
      if (m.ch !== ch) return '';
      const open = isUnlocked(s, MISSIONS, i);
      const h = s.hearts[m.id] || 0;
      const st = h > 0 ? 'done' : open ? 'now' : 'locked';
      const hidden = st === 'locked' && !isUnlocked(s, MISSIONS, Math.max(0, i - 1));
      const icon = m.pig === 'all' ? '<span class="all3">×3</span>' : m.pig === 'any' ? '<span class="all3">?</span>' : canvasSlot(() => pigHead(m.pig, s.wearing[m.pig]), 'head');
      return `<button class="mrow ${st}" data-m="${i}" ${st === 'locked' ? 'disabled' : ''}>
        <span class="mn">${m.n}</span>
        <span class="mi">${hidden ? '<span class="all3">?</span>' : icon}</span>
        <span class="mt"><b>${hidden ? '? ? ?' : m.title}</b><small>${hidden ? 'lukittu' : st === 'locked' ? 'lukittu · ' + m.pets : m.pets}</small>${hidden ? '' : pips(m.diff)}</span>
        <span class="mh">${st === 'done' ? heartsHtml(h, 13) : st === 'now' ? '<em>UUSI!</em>' : '<span class="lock">🔒︎</span>'}</span>
      </button>`;
    }).join('');
    const tabs = CHAPTERS.map((c) => `<button class="tab${c.n === ch ? ' on' : ''}" data-ch="${c.n}">${c.name}${c.n === 2 && !ch2open ? ' 🔒︎' : ''}</button>`).join('');
    this.render(`
      <div class="topnav"><button class="back" data-go="select">◂</button><span class="total">${canvasSlot(() => heartSprite())} ${totalHearts(s)}/${ALL_HEARTS}</span></div>
      <div class="sel-logo">TEHTÄVÄT</div>
      <div class="tabs chapter-tabs">${tabs}</div>
      ${ch === 2 && !ch2open ? '<div class="ch-note">Talvi alkaa, kun tehtävä 8 on tehty.</div>' : ''}
      <div class="mrows">${rows}</div>
    `, 'sel mlist');
    this.on('[data-go]', (el) => app.goto(el.dataset.go));
    this.on('[data-ch]', (el) => this.show('missions', { ch: +el.dataset.ch }));
    this.on('[data-m]', (el) => app.goto('intro', { i: +el.dataset.m }));
    const now = this.root.querySelector('.mrow.now');
    now?.scrollIntoView?.({ block: 'nearest' });
  }

  // ---------- mission intro ----------
  show_intro({ i = 0, pig } = {}) {
    const app = this.app, s = app.save, m = MISSIONS[i];
    const choose = m.pig === 'any';
    const pigName = choose ? pig || s.lastPig : m.pig === 'all' ? null : m.pig;
    const best = s.hearts[m.id] || 0;
    const who = m.pig === 'all'
      ? `<div class="who3">${PIGS.map((n) => canvasSlot(() => pigHead(n, s.wearing[n]), 'head')).join('')}</div><div class="who-txt">Pelaat kaikilla kolmella. Vaihda marsua VAIHDA-napista.</div>${m.powerTip ? PIGS.map((n) => `<div class="power power3"><b>${CAST[n].ab}</b> ${m.powerTip[n]}</div>`).join('') : ''}`
      : `<div class="who1">${canvasSlot(() => pigPortrait(pigName, s.wearing[pigName], 30), 'big')}</div>
         <div class="who-txt">${choose ? 'Valitse marsu:' : `Pelaat: <b>${CAST[pigName].nick || CAST[pigName].name}</b>`}</div>
         ${choose ? `<div class="tabs">${PIGS.map((n) => `<button class="tab${n === pigName ? ' on' : ''}" data-pig="${n}">${CAST[n].nick || CAST[n].name}</button>`).join('')}</div>` : ''}
         <div class="power"><b>${CAST[pigName].ab}</b> ${m.powerTip?.[pigName] || CAST[pigName].abTxt}</div>`;
    const goals = [{ fi: 'Tehtävä suoritettu' }, ...(m.bonuses || [])].map((b) => `<li>${canvasSlot(() => heartSprite())}<span>${esc(b.fi)}</span></li>`).join('');
    this.render(`
      <div class="topnav"><button class="back" data-go="missions">◂</button>${best ? `<span class="best">Paras: ${heartsHtml(best, 12)}</span>` : ''}</div>
      <div class="intro-box">
        <div class="m-kicker">${m.kicker}</div>
        <div class="m-title">${m.title}</div>
        <div class="m-obj">${esc(m.objective)}</div>
        <div class="pets-line">Paikalla: ${m.pets}</div>
      </div>
      ${who}
      <div class="goals"><div class="goals-h">Näin saat kolme sydäntä</div><ul>${goals}</ul></div>
      ${m.notReady ? '<div class="soon">Tämä tehtävä on vielä tekeillä!</div>' : ''}
      <button class="sel-btn" data-start ${m.notReady ? 'disabled' : ''}>Aloita ▸</button>
    `, 'sel intro');
    this.on('[data-go]', (el) => app.goto(el.dataset.go));
    this.on('[data-pig]', (el) => { s.lastPig = el.dataset.pig; app.persist(); this.show('intro', { i, pig: el.dataset.pig }); });
    this.on('[data-start]', () => {
      if (m.notReady) return;
      // first time with a new pet: a card introduces them first
      const ids = newFriends(s, m);
      if (ids.length) app.goto('friend', { ids, then: () => app.play(m.id, pigName) });
      else app.play(m.id, pigName);
    });
  }

  // ---------- reward ----------
  show_reward() {
    const app = this.app, r = app.lastReward;
    if (!r) return app.goto('missions');
    const { mission: m, result } = r;
    const i = MISSIONS.findIndex((x) => x.id === m.id);
    const finale = m.pig === 'all';
    const next = MISSIONS[i + 1];
    const s = app.save;
    const pigs = r.pig.map((n) => ({ name: n, hat: s.wearing[n] }));
    const names = r.pig.map((n) => CAST[n].nick || CAST[n].name);
    const who = names.length > 1 ? 'Kaikki kolme' : names[0];
    const lapItems = ['Sylissä', 'Rapsutuksia', 'Herkkupala'];
    const unlocks = [
      ...r.newHats.map((h) => `<div class="ul">${canvasSlot(() => hatSprite(h), 'hat')}<span><small>UUSI HATTU</small>${HATS[h].fi}</span></div>`),
      ...r.newRooms.map((room) => `<div class="ul"><span class="room-ic">⌂</span><span><small>UUSI ALUE</small>${ROOM_NAMES[room] || room}</span></div>`),
    ].join('');
    const title = result.hearts === 3 ? 'Täydet sydämet!' : result.hearts === 2 ? 'Pääsit syliin!' : 'Syliin!';
    this.render(`
      <div class="mission reward-top"><div class="m-kicker">${finale ? 'FINAALI SUORITETTU!' : 'TEHTÄVÄ SUORITETTU!'}</div><div class="m-title">${m.title}</div><div class="m-obj">${m.rewardText ? `${m.rewardText} Aika ${fmt(result.time)}.` : finale ? `Kaikki kolme ehtivät kotiin ennen lapsia! Hyvää joulua! Aika ${fmt(result.time)}.` : `${who} pääsi syliin rapsuteltavaksi. Aika ${fmt(result.time)}.`}</div></div>
      <div class="reward-box">
        <div class="rw-hearts">${[0, 1, 2].map((k) => `<span class="rh" data-k="${k}">${canvasSlot(() => heartSprite('#3a3358'), 'heart h34')}</span>`).join('')}</div>
        <div class="rw-title">${title}</div>
        <div class="rw-list">${lapItems.map((t, k) => `<span class="${k < result.hearts ? 'got' : ''}">♥ ${t}</span>`).join('')}</div>
        <ul class="rw-bonus">${result.bonuses.map((b) => `<li class="${b.got ? 'got' : ''}">${b.got ? '✓' : '✗'} ${esc(b.fi)}</li>`).join('')}</ul>
        ${unlocks ? `<div class="rw-unlocks">${unlocks}</div>` : ''}
        <div class="row-btns"><button class="small-btn" data-go="missions">Tehtävät</button>${next ? `<button class="sel-btn" data-next>Seuraava ▸</button>` : `<button class="sel-btn" data-go="map">Talo ▸</button>`}</div>
      </div>
    `, 'reward');
    this.on('[data-go]', (el) => app.goto(el.dataset.go));
    this.on('[data-next]', () => app.goto('intro', { i: i + 1 }));
    // the buttons wake up after a moment, so a kid still mashing the action
    // button (same spot on the screen) doesn't skip the reward
    const btns = this.root.querySelector('.reward-box .row-btns');
    btns.classList.add('waking');
    setTimeout(() => btns.classList.remove('waking'), 900);
    // hearts pop in one by one
    const hs = [...this.root.querySelectorAll('.rh')];
    let t = 0, shown = 0;
    const box = this.root.querySelector('.reward-box');
    this.animate = (dt) => {
      t += dt;
      const want = Math.min(result.hearts, Math.floor((t - 0.5) / 0.45) + 1);
      while (shown < want && t > 0.5) {
        const el = hs[shown];
        el.querySelector('.cv').replaceChildren(copyCanvas(heartSprite()));
        el.classList.add('pop');
        audio.play('sydan');
        shown++;
        if (shown === result.hearts && (r.newHats.length || r.newRooms.length)) setTimeout(() => audio.play('hattu'), 400);
      }
      const R = app.renderer;
      const boxTop = box.getBoundingClientRect().top - app.canvas.getBoundingClientRect().top;
      const offY = Math.round(Math.min(0, (boxTop / R.scale) / 2 + 20 - 112));
      R.drawScene((g, vh) => drawReward(g, vh, pigs, t, offY, result.hearts, m.id === 'jouluaamu'), rewardTexts(t, offY));
    };
    this.animate(0);
  }

  // ---------- pause ----------
  show_pause() {
    const app = this.app;
    const w = app.world;
    this.render(`
      <div class="dialog">
        <div class="sel-logo small">TAUKO</div>
        <div class="dlg-sub">${w?.mission?.title || ''}</div>
        <button class="sel-btn" data-a="resume">Jatka ▸</button>
        ${w?.mission?.free ? '' : '<button class="small-btn wide" data-a="retry">Aloita tehtävä alusta</button>'}
        <button class="small-btn wide" data-a="sound">Äänet: ${app.save.sound ? 'päällä' : 'pois'}</button>
        <button class="small-btn wide" data-a="quit">${w?.mission?.free ? 'Lopeta kuljeskelu' : 'Lopeta tehtävä'}</button>
      </div>
    `, 'overlay');
    this.on('[data-a=resume]', () => app.resume());
    this.on('[data-a=retry]', () => app.retry());
    this.on('[data-a=sound]', () => { app.setSound(!app.save.sound); this.show('pause'); });
    this.on('[data-a=quit]', () => app.goto(w?.mission?.free ? 'map' : 'missions'));
  }

  // ---------- lost ----------
  show_lost() {
    const app = this.app;
    const w = app.world;
    this.render(`
      <div class="dialog">
        <div class="sel-logo small">VOI EI!</div>
        <div class="dlg-sub">${esc(w?.result?.reason || 'Ei haittaa, yritä uudelleen!')}</div>
        <button class="sel-btn" data-a="retry">Yritä uudelleen ▸</button>
        <button class="small-btn wide" data-a="quit">Tehtäviin</button>
      </div>
    `, 'overlay');
    this.on('[data-a=retry]', () => app.retry());
    this.on('[data-a=quit]', () => app.goto('missions'));
  }

  // ---------- settings ----------
  show_settings({ confirm = 0 } = {}) {
    const app = this.app, s = app.save;
    const ask = ['Aloita alusta', 'Haluatko varmasti aloittaa alusta?', 'Ihan varmasti? Kaikki sydämet ja hatut katoavat!'][confirm];
    this.render(`
      <div class="topnav"><button class="back" data-go="select">◂</button></div>
      <div class="sel-logo">ASETUKSET</div>
      <div class="settings">
        <button class="small-btn wide" data-a="sound">Äänet: ${s.sound ? 'päällä' : 'pois'}</button>
        <button class="small-btn wide ${confirm ? 'danger' : ''}" data-a="reset">${ask}</button>
        ${confirm ? '<button class="small-btn wide" data-a="cancel">Ei sittenkään</button>' : ''}
        <div class="info">
          <p>Edistyminen tallentuu tähän puhelimeen automaattisesti.</p>
          <p>Vinkki: lisää peli Koti-valikkoon (Jaa ⎙ → Lisää Koti-valikkoon), niin se aukeaa koko näytölle ja tallennus säilyy varmasti.</p>
          <p class="credits">Puipulat · joululahja 2026 · Toto, Chico ja Taco</p>
        </div>
      </div>
    `, 'sel settings-screen');
    this.on('[data-go]', (el) => app.goto(el.dataset.go));
    this.on('[data-a=sound]', () => { app.setSound(!s.sound); this.show('settings'); });
    this.on('[data-a=cancel]', () => this.show('settings'));
    this.on('[data-a=reset]', () => {
      if (confirm < 2) return this.show('settings', { confirm: confirm + 1 });
      app.save = resetSave();
      app.persist();
      audio.setEnabled(app.save.sound);
      app.goto('select');
    });
  }

  show_wardrobe(p) { wardrobeScreen(this, p); }
  show_map(p) { mapScreen(this, p); }
  show_chars(p) { charsScreen(this, p); }
  show_char(p) { charScreen(this, p); }
  show_friend(p) { friendScreen(this, p); }
}

export { HAT_ORDER, PIGS };
