// Mission 14 · Autotallin sokkelo (Taco, autotalli). Fetch the hay sack from
// the far side of the garage maze and bring it back to the cat flap. All
// three dogs are in it: Tikva patrols the left way (papanat distract her; if
// she herds you back, the sack stays where you dropped it), Taika naps on the
// right way (hide when she wakes, or get licked: MÄRKÄ), and Simo wanders
// about. When Simo sniffs a dog, both stop for a while: a gap to slip through.
import { SACK } from '../world/rooms/autotalli.js';

export const M14_TIME = 45;

export default {
  id: 'sokkelo',
  powerTip: { taco: 'piiloudu, kun Taika herää tai Tikva katsoo. Papanat houkuttelevat Tikvan nuuskimaan.' },
  bonuses: [
    { id: 'notHerded', fi: 'Tikva ei paimenna sinua', check: (w) => w.stats.caught === 0 },
    { id: 'fast', fi: `Valmis alle ${Math.floor(M14_TIME / 60)}:${String(M14_TIME % 60).padStart(2, '0')}`, check: (w) => w.t < M14_TIME },
  ],

  setup(w) {
    const sack = w.addItem('bag', SACK[0], SACK[1], { goal: true });
    w.addPet('tikva', 60, 272, { route: [[20, 272], [100, 272]], sight: 40, speed: 20 });
    w.addPet('taika', 99, 216, { home: [99, 216], wakeR: 26, speed: 32 });
    w.addPet('simo', 30, 182, { home: [30, 182] });
    w.ms = { sack: sack.id, tips: 0, hintT: 6 };
    w.hint = 'Hae heinäsäkki sokkelon toiselta puolelta ja tuo se kissanluukulle.';
  },

  update(w, dt) {
    const ms = w.ms, pig = w.pig;
    if (ms.hintT > 0) { ms.hintT -= dt; if (ms.hintT <= 0) w.hint = null; }
    const tip = (n, text, secs = 4) => { if (ms.tips < n) { ms.tips = n; w.hint = text; ms.hintT = secs; } };
    const sack = w.items.find((i) => i.id === ms.sack);
    for (const e of w.events) {
      if (e.type === 'herded') {
        // herded back: the sack stays where you were
        if (pig.carry === 'bag') { pig.carry = null; sack.taken = false; sack.x = pig.x; sack.y = pig.y; w.say(pig.x, pig.y - 18, 'säkki jäi!', '#e9c46a', 11, 1); }
        tip(2, 'Tikva vie sinut takaisin! Pudota PAPANA: hän jää nuuskimaan.', 4);
      }
      if (e.type === 'licked') tip(3, 'SLURP! Piiloudu, kun Taika herää.', 3.5);
      if (e.type === 'simoSniff') tip(4, 'Nuuh nuuh! Simo pysäytti sinut. Piiloudu, niin hän kyllästyy.', 3.5);
    }
    const busyDog = w.pets.find((p) => (p.kind === 'tikva' || p.kind === 'taika') && p.busy > 0 && Math.hypot(p.x - pig.x, p.y - pig.y) < 70);
    if (busyDog) tip(1, 'Simo nuuskii koiraa: nyt pääset ohi!', 3);
    // the sack
    if (sack && !sack.taken && !pig.carry && !pig.hidden && !pig.herd && Math.abs(sack.x - pig.x) < 9 && Math.abs(sack.y - pig.y) < 7) {
      sack.taken = true;
      pig.carry = 'bag';
      w.sfx('wheek'); w.sparkle(pig.x, pig.y - 10);
      w.say(pig.x, pig.y - 24, 'Heinäsäkki!', '#e9c46a', 12);
      w.hint = 'Nyt takaisin kissanluukulle!'; ms.hintT = 3;
    }
    if (pig.carry === 'bag' && w.inZone(pig, 'nest') && !pig.hidden) {
      pig.carry = null;
      sack.x = 24; sack.y = 334; sack.taken = false;
      w.sfx('sydan'); w.sparkle(pig.x, pig.y - 8);
      w.win();
    }
  },

  marks(w) {
    const sack = w.items.find((i) => i.id === w.ms.sack);
    if (w.pig.carry === 'bag') return [[20, 324], [30, 326, '#fff5b0']];
    return sack && !sack.taken ? [[sack.x, sack.y - 16]] : [];
  },

  labels(w) {
    const out = [];
    if (w.t < 7) out.push([102, 104, 'heinäsäkki', '#ffe14d', 10], [20, 314, 'kissanluukku', '#c9bfff', 9]);
    if (w.t < 8) for (const p of w.pets) out.push([p.x, p.y + 10, { tikva: 'Tikva', taika: 'Taika', simo: 'Simo' }[p.kind], '#c9bfff', 9]);
    return out;
  },

  hud(w) {
    const pig = w.pig, tk = w.petsOf('tikva')[0], ta = w.petsOf('taika')[0];
    const dog = (p) => (p.busy > 0 ? 'nuuskii Simoa' : null);
    const tikva = dog(tk) ?? (tk.state === 'herd' ? 'paimentaa!' : tk.state === 'sniff' ? 'nuuskii papanaa' : tk.alarm > 0.2 ? 'huomasi jotain!' : 'vartioi');
    const taika = dog(ta) ?? (ta.state === 'sleep' ? 'nukkuu' : ta.state === 'approach' ? 'tulossa!' : 'hereillä');
    return {
      obj: pig.carry === 'bag' ? 'Takaisin kissanluukulle!' : 'Hae heinäsäkki sokkelon toiselta puolelta.',
      progress: [{ icon: '👜', got: pig.carry === 'bag' }],
      meters: [
        { label: 'TIKVA', text: tikva, color: tk.state === 'herd' ? '#ff5d5d' : '#7fcf5f' },
        { label: 'TAIKA', text: taika, color: ta.state === 'approach' ? '#ff9d3c' : '#7fcf5f' },
        { label: 'PIILOSSA', text: pig.hidden ? 'kyllä' : 'ei' },
      ],
    };
  },
};
