// Mission 10 · Nuuskija (Taco, työhuone). Carry the 3 hay cubes from under
// the desk to the door mat, one at a time. Simo is visiting and wants to sniff
// everyone: a sniff stops you for 2 s. Lead him to Pulla (she hisses and he
// hides), or hide in the box or under the desk so he loses interest.
import { cubeSpots } from '../world/rooms/tyohuone.js';

export const M10_TIME = 45;

export default {
  id: 'nuuskija',
  powerTip: { taco: 'piiloon laatikkoon tai pöydän alle: Simo menettää kiinnostuksen.' },
  bonuses: [
    { id: 'sniffs', fi: 'Simo ei pysäytä sinua kertaakaan', check: (w) => !w.stats.sniffed },
    { id: 'fast', fi: `Valmis alle ${Math.floor(M10_TIME / 60)}:${String(M10_TIME % 60).padStart(2, '0')}`, check: (w) => w.t < M10_TIME },
  ],

  setup(w) {
    for (const [x, y] of cubeSpots) w.addItem('hayCube', x, y, { goal: true });
    w.addPet('pulla', 20, 142, { spots: [[20, 142]], solid: true, box: [24, 6], noShadow: true });
    w.addPet('simo', 50, 176, { home: [50, 176] });
    w.ms = { got: 0, tips: 0, hintT: 6 };
    w.hint = 'Hae heinäkuutiot pöydän alta. Simo haluaa tutustua!';
  },

  update(w, dt) {
    const ms = w.ms, pig = w.pig;
    if (ms.hintT > 0) { ms.hintT -= dt; if (ms.hintT <= 0) w.hint = null; }
    const tip = (n, text, secs = 4) => { if (ms.tips < n) { ms.tips = n; w.hint = text; ms.hintT = secs; } };
    for (const e of w.events) {
      if (e.type === 'simoSniff') tip(1, 'Nuuh nuuh! Simo pysäytti sinut. Piiloudu, niin hän kyllästyy.', 4);
      if (e.type === 'pullaHiss') tip(2, 'SSSH! Pulla säikäytti Simon piiloon. Nyt!', 3.5);
    }
    if (!pig.carry && !pig.hidden) {
      for (const it of w.items) {
        if (it.kind !== 'hayCube' || it.taken || it.stashed) continue;
        if (Math.abs(it.x - pig.x) < 8 && Math.abs(it.y - pig.y) < 6) {
          it.taken = true;
          pig.carry = 'hayCube';
          w.sfx('klik');
          w.say(pig.x, pig.y - 22, 'heinää!', '#e6ec8f', 11, 0.9);
          tip(3, 'Vie heinäkuutio ovimatolle.', 3);
          break;
        }
      }
    } else if (pig.carry === 'hayCube' && w.inZone(pig, 'door') && !pig.hidden) {
      pig.carry = null;
      const it = w.items.find((i) => i.kind === 'hayCube' && i.taken && !i.stashed);
      if (it) { it.stashed = true; it.taken = false; it.x = 48 + ms.got * 10; it.y = 248; }
      ms.got++;
      w.sfx('sydan');
      w.sparkle(pig.x, pig.y - 8);
      w.say(pig.x, pig.y - 22, `${ms.got}/3`, '#ffe14d', 12, 1.0);
      if (ms.got >= 3) w.win();
    }
  },

  marks(w) {
    if (w.pig.carry) return [[50, 232], [66, 234, '#fff5b0']];
    return w.items.filter((i) => i.kind === 'hayCube' && !i.taken && !i.stashed).map((i) => [i.x, i.y - 9]);
  },

  labels(w) {
    const out = [];
    if (w.t < 6) out.push([94, 148, 'heinäkuutiot', '#ffe14d', 10]);
    if (w.pig.carry) out.push([58, 232, 'ovimatto', '#c9bfff', 10]);
    if (w.t < 8) {
      const s = w.petsOf('simo')[0], p = w.petsOf('pulla')[0];
      out.push([s.x, s.y + 10, 'Simo', '#c9bfff', 10]);
      out.push([p.x, p.y + 12, 'Pulla', '#c9bfff', 10]);
    }
    return out;
  },

  hud(w) {
    const s = w.petsOf('simo')[0], pig = w.pig;
    const onMe = s.target === pig;
    const simo = s.state === 'shy' ? 'piilossa' : s.state === 'sniff' && onMe ? `nuuskii sinua · ${Math.ceil(pig.freeze)} s` : s.state === 'trail' && onMe ? 'seuraa sinua' : s.state === 'seek' && onMe ? 'tulossa!' : s.state === 'sniff' || s.state === 'play' ? 'nuuskii muita' : 'tutkii';
    return {
      obj: pig.carry ? 'Vie heinäkuutio ovimatolle!' : 'Hae heinäkuutiot pöydän alta. Simo haluaa tutustua!',
      progress: [0, 1, 2].map((i) => ({ icon: '▪', got: i < w.ms.got })),
      meters: [
        { label: 'SIMO', text: simo, color: onMe && s.state !== 'shy' ? '#ff9d3c' : '#7fcf5f' },
        { label: 'PIILOSSA', text: pig.hidden ? 'kyllä' : 'ei' },
      ],
    };
  },
};
