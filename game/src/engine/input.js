// Controls: on-screen joystick and buttons (pointer events, multi-touch) plus
// the keyboard for desktop testing (arrows/WASD, Space = power, P = PAPANA,
// V or Tab = VAIHDA).
export class Input {
  constructor() {
    this.joy = { x: 0, y: 0, id: null };
    this.keys = new Set();
    this.presses = { power: 0, papana: 0, swap: 0 };
    this.sim = null; // simulated input from the debug hook
    this.onAny = null;
    addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      this.keys.add(k);
      if (k === ' ') this.press('power');
      if (k === 'p') this.press('papana');
      if (k === 'v' || k === 'tab') this.press('swap');
      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'tab'].includes(k)) e.preventDefault();
      this.onAny?.();
    });
    addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    addEventListener('blur', () => { this.keys.clear(); this.releaseJoy(); });
  }

  press(name) { this.presses[name]++; }

  // zone: the touch area; base: the visible ring; knob: the thumb
  bindJoystick(zone, base, knob) {
    this.joyEls = { zone, base, knob };
    const update = (e) => {
      const r = base.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2, rad = r.width * 0.42;
      let dx = (e.clientX - cx) / rad, dy = (e.clientY - cy) / rad;
      const m = Math.hypot(dx, dy);
      if (m > 1) { dx /= m; dy /= m; }
      this.joy.x = dx; this.joy.y = dy;
      knob.style.transform = `translate(${dx * rad}px, ${dy * rad}px)`;
    };
    zone.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      // the newest finger on the stick drives it (a second thumb, or a lost
      // pointerup, must never leave the stick dead)
      this.joy.id = e.pointerId;
      zone.setPointerCapture?.(e.pointerId);
      base.classList.add('on');
      update(e);
      this.onAny?.();
    });
    zone.addEventListener('pointermove', (e) => { if (e.pointerId === this.joy.id) { e.preventDefault(); update(e); } });
    const end = (e) => { if (e.pointerId === this.joy.id) this.releaseJoy(); };
    zone.addEventListener('pointerup', end);
    zone.addEventListener('pointercancel', end);
    zone.addEventListener('lostpointercapture', end);
  }

  releaseJoy() {
    this.joy = { x: 0, y: 0, id: null };
    if (this.joyEls) { this.joyEls.knob.style.transform = ''; this.joyEls.base.classList.remove('on'); }
  }

  bindButton(el, name) {
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.press(name);
      el.classList.add('down');
      this.onAny?.();
    });
    const up = () => el.classList.remove('down');
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', up);
  }

  reset() {
    this.presses = { power: 0, papana: 0, swap: 0 };
    this.releaseJoy();
    this.keys.clear();
  }

  // One fixed step's worth of input. Button presses are used once.
  take() {
    let x = this.joy.x, y = this.joy.y;
    const k = this.keys;
    const kx = (k.has('arrowright') || k.has('d') ? 1 : 0) - (k.has('arrowleft') || k.has('a') ? 1 : 0);
    const ky = (k.has('arrowdown') || k.has('s') ? 1 : 0) - (k.has('arrowup') || k.has('w') ? 1 : 0);
    if (kx || ky) { const m = Math.hypot(kx, ky); x = kx / m; y = ky / m; }
    if (this.sim) { x = this.sim.x ?? x; y = this.sim.y ?? y; }
    const out = { x, y, power: this.presses.power > 0, papana: this.presses.papana > 0, swap: this.presses.swap > 0 };
    if (this.presses.power) this.presses.power--;
    if (this.presses.papana) this.presses.papana--;
    if (this.presses.swap) this.presses.swap--;
    return out;
  }
}
