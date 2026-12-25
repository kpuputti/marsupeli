// Sound effects and chiptune music, synthesised live with WebAudio (no audio
// files). Ported from storyboard/sounds.js. Nothing is created before the
// first touch (iOS only allows audio after a user gesture); until then
// play() and music() just remember what to do.

let ctx = null, master = null, sfxBus = null, musicBus = null, noiseBuf = null;

// ---------- synth building blocks ----------
// one oscillator note with a pitch path and a short envelope
function tone({ type = 'square', f = [440], t = 0.2, vol = 0.18, at = 0, vib = 0, vibHz = 0, when = null, out = sfxBus }) {
  const t0 = (when ?? ctx.currentTime) + at;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f[0], t0);
  f.slice(1).forEach((fr, i) => o.frequency.exponentialRampToValueAtTime(fr, t0 + (t * (i + 1)) / (f.length - 1)));
  if (vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = vibHz; lg.gain.value = vib; l.connect(lg).connect(o.frequency); l.start(t0); l.stop(t0 + t); }
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + t);
  o.connect(g).connect(out);
  o.start(t0); o.stop(t0 + t + 0.02);
}
// filtered noise burst (one shared noise buffer, random start)
function noise({ t = 0.2, vol = 0.2, at = 0, type = 'bandpass', f = 1200, f2, q = 1, am = 0, when = null, out = sfxBus }) {
  const t0 = (when ?? ctx.currentTime) + at;
  const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; fl.type = type; fl.Q.value = q;
  fl.frequency.setValueAtTime(f, t0); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + t);
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + t);
  if (am) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = am; lg.gain.value = vol * 0.9; l.connect(lg).connect(g.gain); l.start(t0); l.stop(t0 + t); }
  s.connect(fl).connect(g).connect(out);
  s.start(t0, Math.random() * 0.5, t + 0.05);
}
// soft breath of noise: fades in (so it never clicks), filter sweeps f -> f2,
// volume pulses `pulse` times a second (Tikva's sniff)
function breath({ t = 0.9, vol = 0.4, at = 0, f = 1300, f2 = 2400, q = 1.2, attack = 0.08, pulse = 8, depth = 0.95, when = null, out = sfxBus }) {
  const t0 = (when ?? ctx.currentTime) + at;
  const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(), m = ctx.createGain();
  s.buffer = noiseBuf; s.loop = true; fl.type = 'bandpass'; fl.Q.value = q;
  fl.frequency.setValueAtTime(f, t0); fl.frequency.exponentialRampToValueAtTime(f2, t0 + t);
  g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + attack); g.gain.exponentialRampToValueAtTime(0.0001, t0 + t);
  const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = pulse; lg.gain.value = depth / 2; m.gain.value = 1 - depth / 2;
  l.connect(lg).connect(m.gain); l.start(t0); l.stop(t0 + t);
  s.connect(fl).connect(g).connect(m).connect(out);
  s.start(t0, Math.random() * 0.5); s.stop(t0 + t + 0.05);
}
const notes = (seq, { type = 'square', len = 0.12, gap = 0.11, vol = 0.12, at = 0 } = {}) =>
  seq.forEach((f, i) => f && tone({ type, f: [f], t: len, vol, at: at + i * gap }));
const N = { C4: 262, D4: 294, E4: 330, F4: 349, G4: 392, A4: 440, B4: 494, C5: 523, D5: 587, E5: 659, F5: 698, G5: 784, A5: 880, B5: 988, C6: 1047, E6: 1319, G6: 1568, Eb5: 622, Bb4: 466, Ab4: 415, Eb4: 311 };

// ---------- the 16 storyboard sounds, plus small UI/world extras ----------
export const SOUNDS = {
  vingu: () => tone({ f: [900, 2600, 1800], t: 0.42, vib: 90, vibHz: 28, vol: 0.14 }),
  wheek: () => [0, 0.2, 0.4].forEach((at, i) => tone({ type: 'triangle', f: [1100 + i * 80, 2000 + i * 120], t: 0.16, at, vol: 0.2 })),
  pomota: () => { tone({ type: 'triangle', f: [147, 140], t: 0.35, vol: 0.3 }); tone({ type: 'triangle', f: [98, 92], t: 0.7, vol: 0.35, at: 0.4 }); tone({ type: 'square', f: [196, 185], t: 0.6, vol: 0.05, at: 0.4 }); },
  piiloudu: () => { noise({ t: 0.45, f: 3000, f2: 300, q: 2, vol: 0.25 }); tone({ type: 'sine', f: [800, 200], t: 0.45, vol: 0.12 }); },
  papana: () => tone({ type: 'sine', f: [700, 110], t: 0.12, vol: 0.4 }),
  nuuh: () => breath({}),
  hau: () => [0, 0.28].forEach((at) => { tone({ type: 'sawtooth', f: [340, 190], t: 0.16, vol: 0.14, at }); noise({ t: 0.1, f: 900, q: 1, vol: 0.15, at }); }),
  miau: () => tone({ type: 'triangle', f: [520, 880, 600], t: 0.55, vib: 18, vibHz: 7, vol: 0.2 }),
  kehrays: () => noise({ type: 'lowpass', t: 1.3, f: 180, q: 1, vol: 0.5, am: 22 }),
  nam: () => [0, 0.1, 0.2, 0.36, 0.46].forEach((at) => noise({ t: 0.05, type: 'highpass', f: 2500, vol: 0.3, at })),
  maha: () => tone({ type: 'sine', f: [70, 55, 80, 50], t: 1.0, vib: 12, vibHz: 9, vol: 0.4 }),
  askel: (v = 1) => tone({ type: 'square', f: [1300 + Math.random() * 200], t: 0.025, vol: 0.035 * v }),
  sydan: () => notes([N.C6, N.E6, N.G6], { len: 0.12, gap: 0.08 }),
  hattu: () => { notes([N.G4, N.C5, N.E5, N.G5], { gap: 0.09, len: 0.1 }); notes([N.C6], { type: 'triangle', len: 0.4, at: 0.4, vol: 0.15 }); [0.5, 0.58, 0.66].forEach((at, i) => tone({ type: 'sine', f: [2500 + i * 400], t: 0.08, at, vol: 0.06 })); },
  valmis: () => { notes([N.E5, N.G5, N.E5, N.C6, 0, N.G5, N.C6], { gap: 0.12, len: 0.12, vol: 0.12 }); notes([N.C4, 0, N.E4, 0, N.G4], { type: 'triangle', gap: 0.12, len: 0.2, vol: 0.18 }); },
  // (the 16th storyboard sound, "musa", is the music below)
  // extras
  klik: () => tone({ type: 'square', f: [1800, 1200], t: 0.04, vol: 0.06 }),
  slurp: () => { noise({ t: 0.35, f: 600, f2: 2400, q: 4, vol: 0.3 }); tone({ type: 'sine', f: [300, 900], t: 0.3, vol: 0.1 }); },
  swish: () => noise({ t: 0.22, f: 800, f2: 4000, q: 2, vol: 0.25 }),
  pomps: () => { tone({ type: 'sine', f: [220, 80], t: 0.16, vol: 0.4 }); noise({ t: 0.08, type: 'lowpass', f: 600, vol: 0.2 }); },
  poof: () => noise({ t: 0.3, f: 1500, f2: 400, q: 1, vol: 0.25 }),
  tick: () => tone({ type: 'square', f: [2200], t: 0.03, vol: 0.08 }),
  ovikello: () => { tone({ type: 'sine', f: [N.E5], t: 0.7, vol: 0.25 }); tone({ type: 'sine', f: [N.C5], t: 1.0, vol: 0.25, at: 0.45 }); tone({ type: 'triangle', f: [N.E6], t: 0.3, vol: 0.04 }); },
  // chapter 2: Toopertti's knock and calls, Simo's shy whine, Pulla's hiss
  kop: () => { tone({ type: 'square', f: [1400, 700], t: 0.05, vol: 0.12 }); noise({ t: 0.04, type: 'bandpass', f: 2200, q: 3, vol: 0.25 }); },
  titityy: () => [0, 0.12, 0.24].forEach((at, i) => tone({ type: 'sine', f: i < 2 ? [4200, 3800] : [3600, 2600], t: i < 2 ? 0.07 : 0.22, at, vol: 0.09 })),
  piip: () => tone({ type: 'sine', f: [3800, 4400], t: 0.08, vol: 0.06 }),
  vinku: () => tone({ type: 'triangle', f: [900, 1300, 700], t: 0.45, vib: 30, vibHz: 12, vol: 0.12 }),
  rapina: () => [0, 0.09, 0.2, 0.27, 0.4].forEach((at) => noise({ t: 0.06, type: 'bandpass', f: 2600, q: 1.5, vol: 0.2, at })),
  sahina: () => noise({ t: 0.6, type: 'highpass', f: 3000, vol: 0.3 }),
  // chapter 2 extras: Simo's short sniff, sliding, snow steps, shivering,
  // a carrot popping out of the sand, sleigh bells
  nuuski: () => breath({ t: 0.5, vol: 0.28, f: 2200, f2: 3400, pulse: 12, attack: 0.04 }),
  liuku: () => { noise({ t: 0.5, f: 1800, f2: 700, q: 3, vol: 0.2 }); tone({ type: 'sine', f: [620, 320], t: 0.4, vol: 0.05 }); },
  narske: (v = 1) => noise({ t: 0.06, type: 'bandpass', f: 1400 + Math.random() * 700, q: 0.8, vol: 0.12 * v }),
  vapina: () => { tone({ type: 'triangle', f: [480, 500], t: 0.6, vib: 40, vibHz: 22, vol: 0.1 }); [0, 0.07, 0.14, 0.21, 0.28, 0.35].forEach((at) => tone({ type: 'square', f: [1600], t: 0.02, at, vol: 0.05 })); },
  pops: () => { tone({ type: 'sine', f: [260, 1300], t: 0.08, vol: 0.35 }); noise({ t: 0.05, type: 'highpass', f: 3000, vol: 0.15 }); },
  kulkunen: () => [0, 0.06, 0.12, 0.3, 0.36, 0.42, 0.6].forEach((at, i) => { tone({ type: 'sine', f: [i % 2 ? N.G6 : N.E6], t: 0.1, at, vol: 0.05 }); noise({ t: 0.08, type: 'highpass', f: 7000, vol: 0.12, at }); }),
  ovi: () => { tone({ type: 'sawtooth', f: [180, 240, 160], t: 0.5, vib: 20, vibHz: 14, vol: 0.06 }); noise({ t: 0.15, type: 'lowpass', f: 300, vol: 0.3, at: 0.45 }); },
};

// ---------- music: small chiptune loops ----------
// Each track: step length in seconds (16th notes), melody, bass, hat pattern.
const _ = 0;
export const TRACKS = {
  // the storyboard's living room loop: bouncy bass and a sneaky melody
  koti: { step: 0.15, mel: [N.E5, _, N.G5, N.E5, N.D5, _, N.C5, _, N.D5, N.E5, _, N.G4, N.A4, _, N.C5, _],
    bass: [N.C4 / 2, _, N.C4 / 2, _, N.G4 / 4, _, N.G4 / 4, _, N.A4 / 4, _, N.A4 / 4, _, N.F4 / 4, _, N.G4 / 4, _], hat: [_, _, 1, _] },
  // sneaking: minor, slow, plucky
  hiivinta: { step: 0.19, mel: [N.C5, _, _, N.Eb5, _, _, N.D5, _, N.C5, _, _, N.G4, _, N.Ab4, N.G4, _],
    bass: [N.C4 / 2, _, _, _, N.C4 / 2, _, _, _, N.Ab4 / 4, _, _, _, N.G4 / 4, _, N.G4 / 4, _], hat: [1, _, _, _], soft: true },
  // playful: major, hoppy
  leikki: { step: 0.13, mel: [N.G5, _, N.E5, _, N.C6, _, N.G5, _, N.A5, N.G5, N.E5, _, N.D5, _, N.E5, _],
    bass: [N.C4 / 2, _, N.G4 / 4, _, N.C4 / 2, _, N.G4 / 4, _, N.F4 / 4, _, N.C4 / 2, _, N.G4 / 4, _, N.G4 / 4, _], hat: [_, 1, _, 1] },
  // finale: fast, driving
  finaali: { step: 0.11, mel: [N.C5, N.E5, N.G5, N.C6, N.B5, N.G5, N.E5, N.G5, N.A5, N.F5, N.C5, N.F5, N.G5, N.D5, N.B4, N.D5],
    bass: [N.C4 / 2, N.C4 / 2, _, N.C4 / 2, N.E4 / 2, _, N.G4 / 4, _, N.F4 / 4, N.F4 / 4, _, N.F4 / 4, N.G4 / 4, _, N.G4 / 4, _], hat: [1, _, 1, _] },
  // winter: calm, airy, soft bells
  talvi: { step: 0.17, mel: [N.E5, _, N.G5, _, N.A5, _, N.G5, N.E5, N.D5, _, N.E5, _, N.C5, _, N.D5, _],
    bass: [N.A4 / 4, _, _, _, N.E4 / 2, _, _, _, N.F4 / 4, _, _, _, N.G4 / 4, _, _, _], hat: [_, _, _, 1], soft: true },
  // Christmas morning: quick and jolly, with sleigh-bell hats
  joulu: { step: 0.12, mel: [N.G5, N.G5, N.E5, _, N.C6, _, N.G5, _, N.A5, _, N.F5, N.A5, N.G5, _, N.E5, _],
    bass: [N.C4 / 2, _, N.G4 / 4, _, N.C4 / 2, _, N.G4 / 4, _, N.F4 / 4, _, N.C4 / 2, _, N.G4 / 4, _, N.C4 / 2, _], hat: [1, _, 1, 1] },
};
export const ROOM_MUSIC = {
  olohuone: 'koti', keittio: 'koti', sauna: 'koti', lastenhuone: 'leikki', makuuhuone: 'leikki', piha: 'leikki',
  sohvanalus: 'hiivinta', eteinen: 'hiivinta', talo: 'finaali',
  lasikuisti: 'leikki', tyohuone: 'hiivinta', kylpyhuone: 'leikki', ullakko: 'hiivinta', etupiha: 'talvi', autotalli: 'hiivinta', kellari: 'hiivinta', joulutalo: 'joulu',
};

let track = null, trackName = null, stepI = 0, nextT = 0, timer = null;
function scheduleMusic() {
  if (!ctx || !track || ctx.state !== 'running') return;
  if (nextT < ctx.currentTime) nextT = ctx.currentTime + 0.05;
  while (nextT < ctx.currentTime + 0.25) {
    const i = stepI % 16, tr = track;
    const m = tr.mel[i], b = tr.bass[i];
    if (m) tone({ type: tr.soft ? 'triangle' : 'square', f: [m], t: tr.step * 0.85, vol: tr.soft ? 0.09 : 0.05, when: nextT, out: musicBus });
    if (b) tone({ type: 'triangle', f: [b], t: tr.step * 1.6, vol: 0.2, when: nextT, out: musicBus });
    if (tr.hat[i % 4]) noise({ t: 0.035, type: 'highpass', f: 6000, vol: 0.05, when: nextT, out: musicBus });
    stepI++;
    nextT += tr.step;
  }
}

// ---------- public API ----------
export const audio = {
  enabled: true,
  unlocked: false,
  get ctx() { return ctx; },
  last: {},
  wanted: null,

  // Sound off leaves the phone's own audio (e.g. the kid's music) alone: the
  // context is suspended and no music is scheduled. Turning it on happens in a
  // tap, so the context can be created or resumed right away.
  setEnabled(v) {
    const was = this.enabled;
    this.enabled = v;
    if (master) master.gain.setTargetAtTime(v ? 0.8 : 0, ctx.currentTime, 0.02);
    if (!v) {
      Promise.resolve(ctx?.suspend?.()).catch(() => {});
      // give the phone's own audio (the kid's music) back
      try { if (navigator.audioSession) navigator.audioSession.type = 'auto'; } catch { /* not supported */ }
    }
    else if (!was) this.unlock();
  },

  // Call from the first touch / key press. Creates the audio context.
  unlock() {
    if (typeof window === 'undefined' || !this.enabled) return;
    try {
      // iOS: play even with the ring/silent switch on silent (Safari 16.4+)
      if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback';
    } catch { /* not supported */ }
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = this.enabled ? 0.8 : 0; master.connect(ctx.destination);
      sfxBus = ctx.createGain(); sfxBus.gain.value = 1; sfxBus.connect(master);
      musicBus = ctx.createGain(); musicBus.gain.value = 0.55; musicBus.connect(master);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      // a silent blip wakes the output up on iOS
      const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(0);
      timer = setInterval(scheduleMusic, 60);
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) Promise.resolve(ctx.suspend?.()).catch(() => {});
        else if (audio.enabled) Promise.resolve(ctx.resume?.()).catch(() => {});
      });
    }
    if (ctx.state !== 'running') ctx.resume?.().catch(() => {});
    this.unlocked = true;
    if (this.wanted !== undefined) this.music(this.wanted);
  },

  play(id, ...args) {
    if (!ctx || !this.enabled || ctx.state !== 'running') return false;
    const fn = SOUNDS[id];
    if (!fn) return false;
    // the same sound at most every 60 ms (several pets reacting at once)
    const now = ctx.currentTime;
    if (this.last[id] && now - this.last[id] < 0.06) return false;
    this.last[id] = now;
    try { fn(...args); } catch { /* never let a sound break the game */ }
    return true;
  },

  // music(room id or track name or null)
  music(name) {
    this.wanted = name;
    const tn = name ? (TRACKS[name] ? name : ROOM_MUSIC[name] || 'koti') : null;
    if (tn === trackName) return;
    trackName = tn;
    track = tn ? TRACKS[tn] : null;
    stepI = 0;
    if (ctx) nextT = ctx.currentTime + 0.1;
  },
};
