// Puipulat sounds: tiny retro synth effects made live with WebAudio (no audio files).

let AC;
const ac = () => (AC ||= new (window.AudioContext || window.webkitAudioContext)());

// one oscillator note with a pitch path and a short envelope
function tone({ type = 'square', f = [440], t = 0.2, vol = 0.18, at = 0, vib = 0, vibHz = 0 }) {
  const c = ac(), t0 = c.currentTime + at;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f[0], t0);
  f.slice(1).forEach((fr, i) => o.frequency.exponentialRampToValueAtTime(fr, t0 + (t * (i + 1)) / (f.length - 1)));
  if (vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = vibHz; lg.gain.value = vib; l.connect(lg).connect(o.frequency); l.start(t0); l.stop(t0 + t); }
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + t);
  o.connect(g).connect(c.destination);
  o.start(t0); o.stop(t0 + t + 0.02);
}
// filtered noise burst
function noise({ t = 0.2, vol = 0.2, at = 0, type = 'bandpass', f = 1200, f2, q = 1, am = 0 }) {
  const c = ac(), t0 = c.currentTime + at;
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * t), c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
  s.buffer = buf; fl.type = type; fl.Q.value = q;
  fl.frequency.setValueAtTime(f, t0); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + t);
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + t);
  if (am) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = am; lg.gain.value = vol * 0.9; l.connect(lg).connect(g.gain); l.start(t0); l.stop(t0 + t); }
  s.connect(fl).connect(g).connect(c.destination);
  s.start(t0);
}
// soft breath of noise: fades in (so it never clicks), filter sweeps f -> f2,
// volume pulses `pulse` times a second
function breath({ t = 0.9, vol = 0.4, at = 0, f = 1300, f2 = 2400, q = 1.2, attack = 0.08, pulse = 8, depth = 0.95 }) {
  const c = ac(), t0 = c.currentTime + at;
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * t), c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(), m = c.createGain();
  s.buffer = buf; fl.type = 'bandpass'; fl.Q.value = q;
  fl.frequency.setValueAtTime(f, t0); fl.frequency.exponentialRampToValueAtTime(f2, t0 + t);
  g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + attack); g.gain.exponentialRampToValueAtTime(0.0001, t0 + t);
  const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = pulse; lg.gain.value = depth / 2; m.gain.value = 1 - depth / 2;
  l.connect(lg).connect(m.gain); l.start(t0); l.stop(t0 + t);
  s.connect(fl).connect(g).connect(m).connect(c.destination);
  s.start(t0);
}
const notes = (seq, { type = 'square', len = 0.12, gap = 0.11, vol = 0.12, at = 0 } = {}) =>
  seq.forEach((f, i) => f && tone({ type, f: [f], t: len, vol, at: at + i * gap }));
const N = { C5: 523, D5: 587, E5: 659, F5: 698, G5: 784, A5: 880, B5: 988, C6: 1047, E6: 1319, G6: 1568, C4: 262, E4: 330, G4: 392, A4: 440, F4: 349, D4: 294, B4: 494 };

const SOUNDS = [
  { id: 'vingu', fi: 'VINGU!', en: 'Toto’s squeak', note: 'Square wave sliding up fast with wobble.', play: () => { tone({ f: [900, 2600, 1800], t: 0.42, vib: 90, vibHz: 28, vol: 0.14 }); } },
  { id: 'wheek', fi: 'Vinku vinku', en: 'Happy guinea pig wheek', note: 'Three rising squeaks, like when the fridge opens.', play: () => { [0, 0.2, 0.4].forEach((at, i) => tone({ type: 'triangle', f: [1100 + i * 80, 2000 + i * 120], t: 0.16, at, vol: 0.2 })); } },
  { id: 'pomota', fi: 'POMOTA', en: 'Chico’s silent stare', note: 'A low “dun… DUN”. Silent boss, loud music.', play: () => { tone({ type: 'triangle', f: [147, 140], t: 0.35, vol: 0.3 }); tone({ type: 'triangle', f: [98, 92], t: 0.7, vol: 0.35, at: 0.4 }); tone({ type: 'square', f: [196, 185], t: 0.6, vol: 0.05, at: 0.4 }); } },
  { id: 'piiloudu', fi: 'PIILOUDU', en: 'Taco vanishes', note: 'A falling whoosh into the shadows.', play: () => { noise({ t: 0.45, f: 3000, f2: 300, q: 2, vol: 0.25 }); tone({ type: 'sine', f: [800, 200], t: 0.45, vol: 0.12 }); } },
  { id: 'papana', fi: 'PAPANA', en: 'Plop', note: 'A tiny pitch drop. Short, so it never gets annoying.', play: () => { tone({ type: 'sine', f: [700, 110], t: 0.12, vol: 0.4 }); } },
  { id: 'nuuh', fi: 'Nuuh nuuh', en: 'Tikva sniffs', note: 'One breathy “ffff” pulsing eight times a second. Fades in, so it never clicks.', play: () => { breath({}); } },
  { id: 'hau', fi: 'Hau!', en: 'Taika barks', note: 'Saw wave dropping, plus noise. Friendly, not scary.', play: () => { [0, 0.28].forEach((at) => { tone({ type: 'sawtooth', f: [340, 190], t: 0.16, vol: 0.14, at }); noise({ t: 0.1, f: 900, q: 1, vol: 0.15, at }); }); } },
  { id: 'miau', fi: 'Miau?', en: 'Pilli wants to play', note: 'Up-and-down slide with vibrato.', play: () => { tone({ type: 'triangle', f: [520, 880, 600], t: 0.55, vib: 18, vibHz: 7, vol: 0.2 }); } },
  { id: 'kehrays', fi: 'Hrrr…', en: 'Pulla purrs (and won’t move)', note: 'Low noise pulsing 22 times a second.', play: () => { noise({ type: 'lowpass', t: 1.3, f: 180, q: 1, vol: 0.5, am: 22 }); } },
  { id: 'nam', fi: 'Nam nam', en: 'Munching', note: 'Quick crunchy ticks.', play: () => { [0, 0.1, 0.2, 0.36, 0.46].forEach((at) => noise({ t: 0.05, type: 'highpass', f: 2500, vol: 0.3, at })); } },
  { id: 'maha', fi: 'Murr murr', en: 'Chico’s stomach ache', note: 'Wobbly low rumble.', play: () => { tone({ type: 'sine', f: [70, 55, 80, 50], t: 1.0, vib: 12, vibHz: 9, vol: 0.4 }); } },
  { id: 'askel', fi: 'Tip tap', en: 'Tiny footsteps', note: 'Very short clicks, quieter when sneaking.', play: () => { for (let i = 0; i < 8; i++) tone({ type: 'square', f: [i % 2 ? 1500 : 1300], t: 0.025, vol: 0.06, at: i * 0.09 }); } },
  { id: 'sydan', fi: 'Sydän', en: 'Heart earned', note: 'Quick three-note arpeggio, one per heart.', play: () => { notes([N.C6, N.E6, N.G6], { len: 0.12, gap: 0.08 }); } },
  { id: 'hattu', fi: 'Uusi hattu!', en: 'Hat unlocked', note: 'Rising fanfare with a sparkle on top.', play: () => { notes([N.G4, N.C5, N.E5, N.G5], { gap: 0.09, len: 0.1 }); notes([N.C6], { type: 'triangle', len: 0.4, at: 0.4, vol: 0.15 }); [0.5, 0.58, 0.66].forEach((at, i) => tone({ type: 'sine', f: [2500 + i * 400], t: 0.08, at, vol: 0.06 })); } },
  { id: 'valmis', fi: 'Tehtävä suoritettu!', en: 'Mission complete jingle', note: 'A five-note tune, then the lap-time purr.', play: () => { notes([N.E5, N.G5, N.E5, N.C6, 0, N.G5, N.C6], { gap: 0.12, len: 0.12, vol: 0.12 }); notes([N.C4, 0, N.E4, 0, N.G4], { type: 'triangle', gap: 0.12, len: 0.2, vol: 0.18 }); } },
  { id: 'musa', fi: 'Olohuoneen musiikki', en: 'Background music sample', note: 'Chiptune loop idea: bouncy bass and a sneaky melody. Each room gets its own.', play: () => {
    const mel = [N.E5, 0, N.G5, N.E5, N.D5, 0, N.C5, 0, N.D5, N.E5, 0, N.G4, N.A4, 0, N.C5, 0];
    const bass = [N.C4, N.C4, N.G4 / 2, N.G4 / 2, N.A4 / 2, N.A4 / 2, N.F4 / 2, N.G4 / 2];
    for (let r = 0; r < 2; r++) { notes(mel, { gap: 0.15, len: 0.12, vol: 0.07, at: r * 2.4 }); notes(bass, { type: 'triangle', gap: 0.3, len: 0.22, vol: 0.2, at: r * 2.4 }); for (let i = 0; i < 8; i++) noise({ t: 0.04, type: 'highpass', f: 6000, vol: 0.06, at: r * 2.4 + i * 0.3 + 0.15 }); }
  } },
];

