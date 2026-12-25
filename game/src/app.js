// The app: screens, the fixed-step loop, and the debug hook.
import { World, DT } from './world/world.js';
import { Renderer } from './render.js';
import { Input } from './engine/input.js';
import { Hud } from './ui/hud.js';
import { ROOMS } from './world/rooms/index.js';
import { pihaWinter } from './world/rooms/piha.js';
import { PAPANA_CROWN } from './missions/meta.js';
import { MISSIONS, missionById, freeRoam } from './missions/index.js';
import * as save from './save.js';
import { Screens } from './ui/screens.js';
import { audio } from './audio/audio.js';
import { walkTo, avoidSnacks, avoidPets } from './world/bot.js';

export class App {
  constructor() {
    this.canvas = document.getElementById('screen');
    this.hudEl = document.getElementById('hud');
    this.uiEl = document.getElementById('ui');
    this.renderer = new Renderer(this.canvas);
    this.input = new Input();
    this.hud = new Hud(this.hudEl, this.input);
    this.save = save.load();
    this.seed = 1;
    this.world = null;
    this.screen = null;
    this.manual = false;
    this.paused = false;
    this.acc = 0;
    this.screens = new Screens(this);
    audio.setEnabled(this.save.sound);
    // sound starts only after the first touch (iOS rule); keep listening, iOS can suspend audio later
    const unlock = () => audio.unlock();
    for (const ev of ['pointerdown', 'touchend', 'keydown']) addEventListener(ev, unlock, { capture: true, passive: true });
    this.resize();
    addEventListener('resize', () => this.resize());
    visualViewport?.addEventListener('resize', () => this.resize());
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.screen === 'play') this.pause(); });
    // turned sideways: the "turn the phone" message covers the game, so pause it
    this.sideways = matchMedia('(orientation: landscape) and (max-height: 500px)');
    this.sideways.addEventListener?.('change', (e) => { if (e.matches) this.pause(); });
  }

  resize() {
    const r = document.getElementById('app').getBoundingClientRect();
    this.renderer.resize(r.width, r.height, devicePixelRatio);
    if (this.world && this.screen === 'play') this.updateInsets();
  }
  updateInsets() {
    const i = this.hud.insets();
    this.renderer.setInsets(i.top, i.bottom);
  }

  start() {
    this.goto('select');
    let last = performance.now();
    const frame = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      this.frame(dt);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  frame(dt) {
    const w = this.world;
    if (w && this.screen === 'play') {
      if (!this.manual && !this.paused && !this.sideways.matches) {
        this.acc += dt;
        let n = 0;
        while (this.acc >= DT && n < 6) { this.step(); this.acc -= DT; n++; }
        if (n === 6) this.acc = 0;
      }
      this.hud.update(w);
      if ((this.frameNo = (this.frameNo || 0) + 1) % 20 === 0) this.updateInsets();
      this.renderer.follow(w);
      this.renderer.draw(w, dt);
    } else if (this.screens.animate) {
      this.screens.animate(dt);
    }
  }

  step() {
    const w = this.world;
    w.update(this.input.take());
    for (const e of w.events) this.onEvent(e);
  }

  onEvent(e) {
    if (e.type === 'sfx') audio.play(e.id, e.vol);
    else if (e.type === 'papana' && this.world) this.countPapana();
    if (e.type === 'sfx' && e.id === 'sydan' && this.world && !this.manual) {
      // a heart flies from the pig into the HUD
      const R = this.renderer, cr = this.canvas.getBoundingClientRect(), p = this.world.pig;
      this.hud.flyHeart(cr.left + (p.x - (R.cam.x || 0)) * R.scale, cr.top + (p.y - 14 - R.cam.y) * R.scale);
    }
    else if (e.type === 'won') {
      // save right away; the reward screen follows a moment later
      this.recordWin();
      const w = this.world;
      setTimeout(() => this.world === w && this.finish(), this.manual ? 0 : 1300);
    }
    else if (e.type === 'lost') setTimeout(() => this.world?.status === 'lost' && this.screens.show('lost'), this.manual ? 0 : 1100);
  }

  // every papana counts toward the total (and the secret crown); in free
  // roaming, the papanat of this visit can set the room's record
  countPapana() {
    const w = this.world, free = !!w.mission?.free;
    const crown = save.addPapana(this.save, free ? w.room.id : null, free ? w.stats.papanat : 0);
    this.persist();
    if (crown) {
      audio.play('hattu');
      this.screens.toast(`${PAPANA_CROWN} papanaa! Salainen hattu: Papanakruunu!`);
    }
  }

  // ---------- playing ----------
  play(missionId, pigName) {
    const m = missionById(missionId);
    const pigNames = m.pig === 'all' ? ['toto', 'chico', 'taco'] : [m.pig === 'any' ? pigName || this.save.lastPig : m.pig];
    const room = ROOMS[m.room];
    const pigs = pigNames.map((n) => ({ name: n, x: room.spawn[n][0], y: room.spawn[n][1], hat: this.save.wearing[n] ?? null }));
    this.world = new World({ room, mission: m, pigs, seed: this.seed });
    this.current = { missionId, pigName: pigNames[0] };
    this.enterPlay();
  }

  // Free roaming: all three pigs are in the room (VAIHDA switches), no goal.
  roam(roomId, pigName = this.save.lastPig) {
    // the back garden is snowy once chapter 2 is open (mission 7 stays summer)
    const room = roomId === 'piha' && this.save.rooms.includes('lasikuisti') ? pihaWinter : ROOMS[roomId];
    const m = freeRoam(room, { met: this.save.met, record: this.save.papanat.rooms[roomId] || 0, xmas: !!this.save.hearts.jouluaamu });
    const names = ['toto', 'chico', 'taco'];
    const pigs = names.map((n) => ({ name: n, x: room.spawn[n][0], y: room.spawn[n][1], hat: this.save.wearing[n] ?? null }));
    this.world = new World({ room, mission: m, pigs, seed: this.seed });
    // stand side by side in the middle of the room, if there is space
    const b = room.bounds, cy = Math.round(b.y + b.h * 0.55);
    const w = this.world;
    const ok = (x, y) => w.free(x, y) && w.pets.every((q) => Math.hypot(q.x - x, q.y - y) > 36);
    for (const dy of [0, 12, -12, 24, -24, 36, -36, 48, -48, 60]) {
      if (w.pigs.every((p, i) => ok(60 + (i - 1) * 18, cy + dy))) {
        w.pigs.forEach((p, i) => { p.x = 60 + (i - 1) * 18; p.y = cy + dy; });
        break;
      }
    }
    this.world.active = Math.max(0, names.indexOf(pigName));
    this.current = { roomId, pigName };
    this.enterPlay();
  }

  enterPlay() {
    this.input.reset();
    this.paused = false;
    this.acc = 0;
    this.screens.clear();
    this.canvas.style.visibility = 'visible';
    this.screen = 'play';
    this.hudEl.hidden = false;
    this.hud.build(this.world, { onPause: () => this.pause() });
    this.updateInsets();
    this.renderer.follow(this.world, true);
    audio.music(this.world.room.music || 'olohuone');
  }

  pause() {
    // not once the mission is won or lost: the result screen is on its way or showing
    if (this.screen !== 'play' || this.paused || this.world?.status !== 'play') return;
    this.paused = true;
    this.input.reset();
    audio.music(null);
    this.screens.show('pause');
  }
  resume() {
    this.paused = false;
    this.input.reset();
    if (this.world) audio.music(this.world.room.music || 'olohuone');
    this.screens.clear();
  }
  retry() {
    if (this.current?.missionId) this.play(this.current.missionId, this.current.pigName);
    else if (this.current?.roomId) this.roam(this.current.roomId, this.current.pigName);
  }

  recordWin() {
    const w = this.world;
    const m = w?.mission;
    if (!m || m.free || w.status !== 'won' || this.lastReward?.world === w) return;
    const before = save.snapshotUnlocks(this.save);
    save.recordResult(this.save, m, w.result.hearts);
    save.store(this.save);
    const after = save.snapshotUnlocks(this.save);
    this.lastReward = { world: w, mission: m, result: w.result, pig: w.pigs.map((p) => p.name), newHats: after.hats.filter((h) => !before.hats.includes(h)), newRooms: after.rooms.filter((r) => !before.rooms.includes(r)) };
  }
  finish() {
    const w = this.world;
    if (!w || w.status !== 'won' || w.mission?.free) return;
    this.recordWin();
    this.leavePlay();
    this.goto('reward');
  }

  leavePlay() {
    this.input.reset();
    this.hudEl.hidden = true;
    this.hudEl.innerHTML = '';
    this.world = null;
    this.paused = false;
    audio.music(null);
  }

  goto(screen, params) {
    if (this.screen === 'play' && screen !== 'play') this.leavePlay();
    this.screen = screen;
    this.screens.show(screen, params);
  }

  persist() { save.store(this.save); }
  setSound(on) { this.save.sound = on; audio.setEnabled(on); this.persist(); }
}

// ---------- debug hook (?debug) ----------
export function installDebug(app) {
  const api = {
    ready: true,
    app,
    step(n = 1) {
      app.manual = true;
      for (let i = 0; i < n && app.world; i++) {
        app.step();
        if (app.world && app.world.status !== 'play') break;
      }
      if (app.world) { app.renderer.follow(app.world, true); app.renderer.draw(app.world, 0); app.hud.update(app.world); }
      return api.state();
    },
    auto() { app.manual = false; app.input.sim = null; },
    input(i = {}) {
      app.input.sim = { x: i.x ?? 0, y: i.y ?? 0 };
      if (i.power) app.input.press('power');
      if (i.papana) app.input.press('papana');
      if (i.swap) app.input.press('swap');
    },
    state() {
      return { screen: app.screen, paused: app.paused, world: app.world ? app.world.snapshot() : null, save: JSON.parse(JSON.stringify(app.save)), reward: app.lastReward ? { hearts: app.lastReward.result.hearts, newHats: app.lastReward.newHats, newRooms: app.lastReward.newRooms } : null };
    },
    start(missionId, pig) { app.manual = true; app.play(missionId, pig); return api.state(); },
    roam(roomId, pig) { app.manual = true; app.roam(roomId, pig); return api.state(); },
    goto(screen, params) { app.goto(screen, params); return api.state(); },
    save() { app.persist(); return JSON.parse(localStorage.getItem('marsupeli-save')); },
    reset() { localStorage.removeItem('marsupeli-save'); app.save = save.load(); return api.state(); },
    setSeed(n) { app.seed = n; },
    setSave(s) { app.save = { ...save.load(), ...s }; app.persist(); },
    // Walk the active pig to (x, y) along a path, stepping the game. Returns true when there.
    // opts: maxSteps, avoid ('snacks' | 'pets'), power (a function (world) => bool, as source text),
    // sneak (max joystick push, e.g. 0.55)
    walkTo(x, y, opts = {}) {
      if (typeof opts === 'number') opts = { maxSteps: opts };
      app.manual = true;
      const w = app.world;
      const avoid = { snacks: avoidSnacks, pets: avoidPets }[opts.avoid] || null;
      const power = opts.power ? new Function('w', `return (${opts.power})`) : null;
      const r = walkTo(w, x, y, (inp) => {
        const k = opts.sneak ? Math.min(1, opts.sneak / (Math.hypot(inp.x, inp.y) || 1)) : 1;
        app.input.sim = { x: inp.x * k, y: inp.y * k };
        if (power?.(w)) app.input.press('power');
        app.step();
      }, opts.maxSteps || 1800, 2.5, avoid);
      app.input.sim = { x: 0, y: 0 };
      if (app.world) { app.renderer.follow(app.world, true); app.renderer.draw(app.world, 0); }
      return r;
    },
    wait(n) { app.input.sim = { x: 0, y: 0 }; return api.step(n); },
    // Run a mission bot (world/bots) on the current mission until it ends.
    async bot(id) {
      const { BOTS } = await import('./world/bots/index.js');
      app.manual = true;
      const w = app.world;
      BOTS[id || w.mission.id](w, (inp) => { api.input(inp); app.step(); });
      app.input.sim = { x: 0, y: 0 };
      return api.state();
    },
    missions: () => MISSIONS.map((m) => m.id),
    audio: () => ({ ctx: !!audio.ctx, state: audio.ctx?.state ?? null, enabled: audio.enabled, wanted: audio.wanted }),
    // Finish the current mission now with the given bonuses (for flow tests).
    forceWin(bonusesGot = []) {
      const w = app.world;
      if (!w?.mission) return null;
      w.mission = { ...w.mission, bonuses: (w.mission.bonuses || []).map((b, i) => ({ ...b, check: () => !!bonusesGot[i] })) };
      w.win();
      for (const e of w.events) app.onEvent(e);
      return api.state();
    },
  };
  window.__marsu = api;
}
