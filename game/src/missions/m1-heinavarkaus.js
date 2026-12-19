// Mission 1 · Heinävarkaus (Taco). Sneak to the hay under the window and back
// to the cage. Tikva patrols and herds you home if she spots you; a papana
// makes her stop to sniff. Also the tutorial mission.
const TARGET = 75;

export default {
  id: 'heinavarkaus',
  powerTip: { taco: 'piiloudu laatikkoon tai pöydän alle. Tikva ei näe sinua.' },
  bonuses: [
    { id: 'notCaught', fi: 'Tikva ei paimenna sinua kertaakaan', check: (w) => w.stats.caught === 0 },
    { id: 'fast', fi: `Alle ${Math.floor(TARGET / 60)}:${String(TARGET % 60).padStart(2, '0')}`, check: (w) => w.t < TARGET },
  ],

  setup(w) {
    w.addPet('tikva', 62, 196, { route: [[40, 134], [96, 136], [100, 196], [40, 204]], sight: 42 });
    w.addPet('pulla', 62, 104, { spots: [], zBoost: 12, noShadow: true });
    w.ms = { hay: false, tips: 0, hayItem: null };
    w.hint = 'Liiku joystickillä. Heinät ovat ikkunan alla!';
    w.ms.hintT = 5;
  },

  update(w, dt) {
    const ms = w.ms, pig = w.pig;
    pig.home = w.inZone(pig, 'home') && !pig.carry;
    if (ms.hintT > 0) { ms.hintT -= dt; if (ms.hintT <= 0) w.hint = null; }
    const tip = (n, text, secs = 4.5) => { if (ms.tips < n) { ms.tips = n; w.hint = text; ms.hintT = secs; } };

    // grab hay from the bale, or a dropped tuft (not while Tikva herds you)
    if (!pig.carry && !pig.herd) {
      const dropped = ms.hayItem && w.items.find((i) => i.id === ms.hayItem && !i.taken);
      if (dropped && Math.hypot(dropped.x - pig.x, dropped.y - pig.y) < 10) {
        dropped.taken = true; ms.hayItem = null; pig.carry = 'hay'; w.sfx('nam'); w.say(pig.x, pig.y - 22, 'heinät!', '#ffe14d', 12);
      } else if (!ms.hay && w.inZone(pig, 'hay')) {
        ms.hay = true; pig.carry = 'hay';
        w.sfx('nam'); w.sparkle(pig.x, pig.y - 10);
        w.say(pig.x, pig.y - 22, 'Heinät!', '#ffe14d', 13);
        tip(3, 'Hienoa! Nyt takaisin häkkiin.');
      }
    }
    // spotted while carrying: the hay drops
    if (pig.herd && pig.carry === 'hay') {
      pig.carry = null;
      const it = w.addItem('hay', pig.x, pig.y);
      ms.hayItem = it.id;
      w.say(pig.x, pig.y - 22, 'heinät putosivat!', '#ff9d3c', 11, 1.4);
    }
    const tikva = w.petsOf('tikva')[0];
    if (tikva.state === 'alert' && tikva.alarm > 0.25) tip(1, 'Tikva huomasi sinut! Paina PIILOUDU tai pudota PAPANA.', 4);
    if (tikva.state === 'sniff') tip(2, 'Nuuh nuuh! Papana pitää Tikvan kiireisenä.', 3.5);

    if (pig.carry === 'hay' && w.inZone(pig, 'home')) w.win();
  },

  marks(w) {
    const pig = w.pig;
    if (pig.carry) return [[88, 226, '#ffe14d'], [106, 228, '#fff5b0']];
    const it = w.ms.hayItem && w.items.find((i) => i.id === w.ms.hayItem && !i.taken);
    if (it) return [[it.x, it.y - 8]];
    return [[10, 106], [30, 110], [20, 102, '#fff5b0']];
  },

  labels(w) {
    const out = [];
    if (!w.pig.carry && !w.ms.hay) out.push([19, 101, 'Heinät', '#ffe14d', 12]);
    if (w.pig.carry || w.t < 6) out.push([97, 212, 'häkki', '#c9bfff', 10]);
    return out;
  },

  hud(w) {
    const pig = w.pig, tik = w.petsOf('tikva')[0];
    const note = tik.state === 'sniff' ? 'nuuskii!' : tik.state === 'herd' ? 'paimentaa!' : w.alarm > 0.3 ? 'huomasi!' : '';
    return {
      obj: pig.carry ? 'Vie heinät häkkiin!' : 'Hae heinät ikkunan alta. Tikva vahtii!',
      meters: [
        { label: 'PIILOSSA', text: pig.home ? 'häkissä' : pig.hidden ? 'kyllä' : 'ei' },
        { label: 'HÄLY', value: w.alarm, color: w.alarm > 0.7 ? '#ff5d5d' : '#ff9d3c', note },
      ],
    };
  },
};
