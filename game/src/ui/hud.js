// In-game heads-up display (DOM over the canvas), styled like the storyboard.
import { pigHead, heartSprite } from '../art/sprites.js';
import { PIG_INFO } from '../world/world.js';

const fmt = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
export { fmt };

export class Hud {
  constructor(root, input) {
    this.root = root;
    this.input = input;
    this.last = {};
  }

  build(world, { onPause }) {
    const m = world.mission;
    const pig = world.pig;
    const multi = world.pigs.length > 1;
    this.root.innerHTML = `
      <div class="hud hud-pixel">
        <div class="hud-top"><div class="topbar">
          <div class="portrait"></div>
          <div class="mission">
            <div class="m-kicker"><span class="kick">${m?.kicker ?? 'VAPAA KULJESKELU'}</span><span class="clock"></span></div>
            <div class="m-title">${m?.title ?? world.room.name}</div>
            <div class="m-obj"></div>
          </div>
          <button class="pause" aria-label="Tauko">II</button>
        </div>
        <div class="hud-row"><div class="meters"></div><div class="hud-right"><div class="m-prog"></div>${multi ? '<button class="swap">⇄ VAIHDA</button>' : ''}</div></div></div>
        <div class="hint" hidden></div>
        <div class="joyzone"><div class="joy"><div class="knob"></div></div></div>
        <button class="act"></button>
        <button class="act3 papana"><span class="pel"></span><b>PAPANA</b><em></em></button>
      </div>`;
    const $ = (s) => this.root.querySelector(s);
    this.el = {
      portrait: $('.portrait'), obj: $('.m-obj'), prog: $('.m-prog'), meters: $('.meters'), clock: $('.clock'),
      act: $('.act'), pap: $('.papana em'), papBtn: $('.papana'), hint: $('.hint'), swap: $('.swap'),
    };
    this.input.bindJoystick($('.joyzone'), $('.joy'), $('.knob'));
    this.input.bindButton(this.el.act, 'power');
    this.input.bindButton(this.el.papBtn, 'papana');
    if (this.el.swap) this.input.bindButton(this.el.swap, 'swap');
    $('.pause').addEventListener('click', onPause);
    this.last = {};
    this.update(world);
    void pig;
  }

  // Heights covered at the top and bottom, in CSS px (for the camera).
  insets() {
    const top = this.root.querySelector('.hud-row');
    const r = top?.getBoundingClientRect();
    return { top: r ? r.bottom + 4 : 90, bottom: 120 };
  }

  set(key, val, fn) { if (this.last[key] !== val) { this.last[key] = val; fn(val); } }

  // A heart flies from (x, y) (CSS px) into the progress icons or the meters.
  flyHeart(x, y) {
    const target = this.root.querySelector('.m-prog .it:not(.got)') || this.root.querySelector('.m-prog') || this.root.querySelector('.portrait');
    if (!target || !this.root.animate) return;
    const src = heartSprite();
    const h = document.createElement('canvas');
    h.width = src.width; h.height = src.height; h.getContext('2d').drawImage(src, 0, 0);
    h.className = 'fly-heart';
    this.root.appendChild(h);
    const r = target.getBoundingClientRect(), app = this.root.getBoundingClientRect();
    const tx = r.left + r.width / 2 - app.left, ty = r.top + r.height / 2 - app.top;
    const fx = x - app.left, fy = y - app.top;
    h.animate([
      { transform: `translate(${fx}px, ${fy}px) scale(1)`, opacity: 1 },
      { transform: `translate(${(fx + tx) / 2 + 30}px, ${Math.min(fy, ty) - 20}px) scale(1.6)`, opacity: 1, offset: 0.4 },
      { transform: `translate(${tx}px, ${ty}px) scale(0.8)`, opacity: 0.6 },
    ], { duration: 700, easing: 'ease-in' }).onfinish = () => { h.remove(); target.animate?.([{ transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 250 }); };
  }

  update(world) {
    const pig = world.pig, m = world.mission;
    const h = m?.hud?.(world) || {};
    this.set('pig', `${pig.name}:${pig.hat}`, () => {
      const c = pigHead(pig.name, pig.hat);
      c.className = 'portrait-art';
      this.el.portrait.replaceChildren(c);
      this.el.act.textContent = PIG_INFO[pig.name].powerFi;
      this.el.act.dataset.pig = pig.name;
    });
    this.set('obj', h.obj ?? m?.objective ?? 'Tutki huonetta.', (v) => { this.el.obj.textContent = v; });
    this.set('clock', h.clock ?? (m ? fmt(world.t) : ''), (v) => { this.el.clock.textContent = v; });
    this.set('prog', JSON.stringify(h.progress || []), () => {
      this.el.prog.innerHTML = (h.progress || []).map((p) => `<span class="it${p.got ? ' got' : ''}">${p.icon}</span>`).join('');
    });
    const meters = h.meters || [];
    this.set('meters', JSON.stringify(meters.map((x) => [x.label, x.text, x.note, x.color, Math.round((x.value || 0) * 20)])), () => {
      this.el.meters.innerHTML = meters.map((x) => `<div class="meter"><span class="m-label">${x.label}</span>${x.text != null
        ? `<span class="m-text">${x.text}</span>`
        : `<span class="m-bar"><i style="width:${Math.round((x.value || 0) * 100)}%;background:${x.color || '#ff9d3c'}"></i></span>`}${x.note ? `<span class="m-note">${x.note}</span>` : ''}</div>`).join('');
    });
    const pc = pig.papanat === Infinity ? '∞' : pig.ache ? 'auto' : `×${pig.papanat}`;
    this.set('pap', pc, (v) => { this.el.pap.textContent = v; this.el.papBtn.classList.toggle('empty', v === '×0'); });
    this.set('cd', pig.powerCd > 0 || !!pig.herd, (v) => this.el.act.classList.toggle('cool', v));
    this.set('hidden', !!pig.hidden, (v) => this.el.act.classList.toggle('active', v));
    this.set('hint', world.hint || '', (v) => { this.el.hint.hidden = !v; this.el.hint.textContent = v; });
  }
}
