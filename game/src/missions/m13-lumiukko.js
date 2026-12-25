// Mission 13 · Lumiukon nenä (Toto, etupiha). The wind blew the snowman's
// carrot nose into the snow: it's under one of the snow mounds. Dig (stand
// still on a mound) and put it back before Toopertti finds it: he pecks the
// mounds open between trips to the feeder, and flies the carrot there. He also dives at you while you
// carry it: VINGU! makes him answer and flutter back to sing. Deep snow is
// slow and cold; the path and your own tracks are fast. KYLMÄ fills outside
// and drains on the porch mat; full means shivering (slow), never a loss.
// Taika bounds around and bumps you.
import { FEEDER } from '../world/rooms/etupiha.js';

export const COLD = { deep: 0.075, path: 0.03, warm: 0.3, shiverEnd: 0.4 };
export const MOUNDS = [[20, 156], [96, 146], [106, 196], [24, 236], [110, 236], [84, 192]];
export const DIG = 0.8;
export const M13_TIME = 22;

export default {
  id: 'lumiukko',
  powerTip: { toto: 'Toopertti vastaa ”ti-ti-tyy!” ja palaa ruokintalaudalle. Taikakin perääntyy.' },
  bonuses: [
    { id: 'notSnatched', fi: 'Toopertti ei vie porkkanaa', check: (w) => !w.stats.snatched },
    { id: 'fast', fi: `Valmis alle ${Math.floor(M13_TIME / 60)}:${String(M13_TIME % 60).padStart(2, '0')}`, check: (w) => w.t < M13_TIME },
  ],

  setup(w) {
    // never under the two mounds nearest the door (too quick)
    const under = 2 + Math.floor(w.rng() * (MOUNDS.length - 2));
    const mounds = MOUNDS.map(([x, y], i) => w.addItem('mound', x, y, { dig: true, peckSecs: 2.5, carrot: i === under, dug: 0 }));
    const carrot = w.addItem('carrot', MOUNDS[under][0], MOUNDS[under][1], { hidden: true, taken: true });
    const t = w.addPet('toopertti', FEEDER.x, FEEDER.y, { mode: 'outdoor', feeder: FEEDER, state: 'feed' });
    t.stT = 6;
    w.addPet('taika', 30, 196, { bounder: true, speed: 30 });
    w.ms = { carrot: carrot.id, mounds: mounds.map((m) => m.id), found: false, tips: 0, hintT: 6 };
    birdTarget(w);
    for (const pig of w.pigs) pig.cold = 0;
    w.hint = 'Tuuli vei lumiukon nenän! Hae se ennen Tooperttia.';
  },

  speedScale: (w, pig) => (pig.shiver ? 0.5 : 1),

  update(w, dt) {
    const ms = w.ms, pig = w.pig;
    if (ms.hintT > 0) { ms.hintT -= dt; if (ms.hintT <= 0) w.hint = null; }
    const tip = (n, text, secs = 4) => { if (ms.tips < n) { ms.tips = n; w.hint = text; ms.hintT = secs; } };
    const carrot = w.items.find((i) => i.id === ms.carrot);
    for (const e of w.events) {
      if (e.type === 'birdDug') reveal(w, w.items.find((i) => i.id === e.id), true);
      if (e.type === 'dropped' || e.type === 'birdDug' || e.type === 'snatch') birdTarget(w);
      if (e.type === 'dive' && ms.found) tip(1, 'Toopertti syöksyy porkkanalle! Paina VINGU!', 3.5);
      if (e.type === 'dive' && !ms.found) tip(1, 'Toopertti etsii myös! Kaiva kinoksia: seiso paikallasi kinoksen päällä.', 4);
      if (e.type === 'snatch') { w.hint = 'Toopertti vei porkkanan ruokintalaudalle! Hae se sieltä.'; ms.hintT = 4; }
      if (e.type === 'taikaBump') tip(3, 'HYPPY! Taika tönäisi sinut. VINGU! pitää hänet loitolla.', 3.5);
    }
    // cold: fills outside (faster in deep snow), drains on the porch mat
    for (const p of w.pigs) {
      if (w.inZone(p, 'porch')) {
        p.cold = Math.max(0, p.cold - COLD.warm * dt);
      } else {
        p.cold = Math.min(1, p.cold + (w.onSnow(p) ? COLD.deep : COLD.path) * dt);
      }
      if (p.cold >= 1 && !p.shiver) {
        p.shiver = true;
        w.stats.shivered = (w.stats.shivered || 0) + 1;
        w.say(p.x, p.y - 22, 'brrr!', '#7fe0ff', 13, 1.2);
        w.sfx('vapina');
        w.hint = 'Brrr! Lämmittele ovimatolla!'; ms.hintT = 4;
      }
      if (p.shiver && p.cold < COLD.shiverEnd) { p.shiver = false; w.say(p.x, p.y - 22, 'lämmin!', '#ffb46b', 11, 1); }
      if (p.shiver && Math.floor(w.t * 4) !== Math.floor((w.t - dt) * 4)) w.fx.parts.push({ x: p.x + (w.fxRng() - 0.5) * 10, y: p.y - 12, vx: 0, vy: -8, c: '#ffffff', t: 0, life: 0.5, g: 0 });
    }
    if (pig.cold > 0.6 && !pig.shiver) tip(2, 'KYLMÄ nousee! Polku ja omat jälkesi ovat nopeampia kuin hanki.', 4);
    // dig a mound: stand still on it for a moment
    const m = !pig.carry && !pig.moving && !(pig.stun > 0) && w.items.find((i) => i.dig && !i.taken && Math.abs(i.x - pig.x) < 8 && Math.abs(i.y - pig.y) < 5);
    for (const i of w.items) if (i.dig && i !== m) i.dug = 0;
    if (m) {
      m.dug += dt;
      if (Math.floor(m.dug * 6) !== Math.floor((m.dug - dt) * 6)) w.puff(m.x + (w.fxRng() - 0.5) * 8, m.y - 2, '#ffffff', 2, 10);
      if (m.dug >= DIG) { m.taken = true; w.puff(m.x, m.y - 3, '#ffffff', 10, 18); w.sfx('poof'); reveal(w, m, false); birdTarget(w); }
    }
    // pick up the carrot
    if (carrot && !carrot.hidden && !carrot.taken && !pig.carry && !(pig.stun > 0) && Math.abs(carrot.x - pig.x) < 8 && Math.abs(carrot.y - pig.y) < 6) {
      carrot.taken = true;
      pig.carry = 'carrot'; pig.carryId = carrot.id;
      w.sfx('wheek'); w.sparkle(pig.x, pig.y - 10, '#f08a2c');
      w.say(pig.x, pig.y - 22, 'Porkkana!', '#f08a2c', 13);
      const t = w.petsOf('toopertti')[0];
      if (t && t.state === 'peck') { t.state = 'home'; t.peck = 0; w.say(t.x, t.y - 12, 'piip!', '#7fe0ff', 10, 0.8); }
      // he saw that: he comes for it soon
      if (t && t.state === 'feed' && t.stT > 1.5) { t.stT = 1.5; w.say(t.x, t.y - 12, 'ti-ti?', '#7fe0ff', 10, 0.8); }
      tip(1, 'Vie nenä lumiukolle!', 3);
    }
    // a bump makes you drop it
    if (pig.carry === 'carrot' && pig.stun > 0 && carrot) {
      pig.carry = null; pig.carryId = null;
      carrot.taken = false; carrot.x = pig.x; carrot.y = pig.y;
      w.say(pig.x, pig.y - 18, 'hups!', '#f08a2c', 11, 0.9);
    }
    // put it on the snowman
    if (pig.carry === 'carrot' && w.inZone(pig, 'nose')) {
      pig.carry = null; pig.carryId = null;
      ms.done = true;
      w.sfx('sydan'); w.sparkle(76, 134, '#f08a2c', 8);
      w.say(70, 118, 'Nenä paikallaan!', '#ffe14d', 13, 1.6);
      w.win();
    }
  },

  marks(w) {
    const c = w.items.find((i) => i.id === w.ms.carrot);
    if (w.pig.carry === 'carrot') return [[70, 176], [80, 178, '#fff5b0']];
    if (c && !c.hidden && !c.taken) return [[c.x, c.y - 10]];
    return w.t < 5 ? w.items.filter((i) => i.dig && !i.taken).map((i) => [i.x, i.y - 8, '#c9d8e8']) : [];
  },

  labels(w) {
    const out = [];
    if (w.t < 6) out.push([30, 142, 'syvä lumi', '#8aa0b8', 9], [52, 200, 'polku', '#8aa0b8', 9], [96, 134, 'kinos', '#8aa0b8', 9]);
    const m = w.items.find((i) => i.dig && !i.taken && i.dug > 0);
    if (m) out.push([m.x, m.y - 14, 'kaivaa...', '#ffffff', 9]);
    if (w.t < 8 || w.pig.cold > 0.75) out.push([58, 124, 'ovimatto: lämmin', '#ffb46b', 9]);
    if (w.pig.carry === 'carrot') out.push([70, 190, 'lumiukko', '#c9bfff', 10]);
    return out;
  },

  // the nose on the snowman once it's back
  drawOver(g, w) {
    if (!w.ms.done) return;
    g.fillStyle = '#f08a2c'; g.fillRect(73, 130, 8, 2); g.fillRect(73, 132, 4, 1);
  },

  hud(w) {
    const pig = w.pig, t = w.petsOf('toopertti')[0];
    const onCarrot = t && t.steal === w.ms.carrot;
    const bird = !t ? '' : t.state === 'peck' ? (onCarrot ? 'nokkii porkkanaa!' : 'kaivaa kinosta') : t.state === 'dive' ? 'syöksyy!' : t.carry ? 'vie porkkanaa!' : 'syö laudalla';
    return {
      obj: pig.carry === 'carrot' ? 'Vie nenä lumiukolle!' : w.ms.found ? 'Hae porkkananenä ennen Tooperttia!' : 'Kaiva kinoksista porkkananenä!',
      progress: [{ icon: '🥕', got: pig.carry === 'carrot' }],
      meters: [
        { label: w.ms.found ? 'NENÄ' : 'LINTU', value: t?.peck || 0, color: '#f08a2c', note: bird },
        { label: 'KYLMÄ', value: pig.cold || 0, color: pig.shiver ? '#ff5d5d' : '#7fe0ff', note: pig.shiver ? 'Palelee!' : '' },
      ],
    };
  },
};

// what was under a mound: the carrot, or just snow
function reveal(w, m, byBird) {
  if (!m) return;
  if (!m.carrot) { if (!byBird) w.say(m.x, m.y - 14, 'pelkkää lunta', '#8aa0b8', 10, 0.9); return; }
  const c = w.items.find((i) => i.id === w.ms.carrot);
  c.hidden = false; c.taken = false; c.x = m.x; c.y = m.y;
  w.ms.found = true;
  w.say(m.x, m.y - 16, byBird ? 'Toopertti löysi sen!' : 'Löytyi!', '#f08a2c', 12, 1.3);
  // the bird that dug it up starts pecking it loose at once
  const t = w.petsOf('toopertti')[0];
  if (byBird && t) { t.steal = c.id; t.state = 'peck'; t.peck = 0.25; }
  if (!byBird) { w.sfx('wheek'); w.sparkle(m.x, m.y - 8, '#f08a2c'); }
  w.hint = byBird ? 'Toopertti löysi porkkanan! Ehdi ensin, tai VINGU!' : 'Porkkana! Ota se ja vie lumiukolle.';
  w.ms.hintT = 3.5;
}

// Toopertti goes for the carrot once it's found, otherwise a random mound
function birdTarget(w) {
  const t = w.petsOf('toopertti')[0];
  if (!t) return;
  const c = w.items.find((i) => i.id === w.ms.carrot);
  if (w.ms.found) { t.steal = c.id; return; }
  const left = w.items.filter((i) => i.dig && !i.taken);
  if (!left.some((i) => i.id === t.steal)) t.steal = left.length ? left[Math.floor(w.rng() * left.length)].id : null;
}
