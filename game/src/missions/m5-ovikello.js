// Mission 5 · Ovikello soi! (Taco). The doorbell rings three times. Each time
// you have 10 seconds to hide (box, basket, under the coats or the bench).
// Taco leaves papanat when he runs; Tikva follows the trail when the door
// opens. Sneak (push the joystick only a little) and no papanat drop.
const RING = 10, ROUNDS = 3;
// Tikva's sniffing walk down the hall when the door opens, then back to the door
const SNIFF_ROUTE = [[60, 150], [40, 196], [60, 236], [84, 196], [60, 128]];

export default {
  id: 'ovikello',
  powerTip: { taco: 'toimii vain piilopaikassa: laatikossa, korissa tai varjossa.' },
  bonuses: [
    { id: 'inTime', fi: 'Piilossa joka kerta ajoissa', check: (w) => w.stats.seen === 0 },
    { id: 'notFound', fi: 'Tikva ei löydä sinua papanoiden avulla', check: (w) => w.stats.found === 0 },
  ],

  setup(w) {
    const t = w.addPet('tikva', 60, 96, { route: [], sight: 30, smell: 44, sniffTime: 0.6, speed: 34, noHerd: true });
    t.gone = true;
    w.pig.trailEvery = 26;
    w.pig.sneakSafe = true;
    w.stats.seen = 0; w.stats.found = 0;
    w.ms = { round: 1, phase: 'ring', timer: RING, blocked: [], tips: 0, hintT: 0, spot: null };
    w.sfx('ovikello');
    w.say(60, 100, 'DING DONG!', '#ffe14d', 15, 1.6);
    w.hint = 'Ovikello! Piiloudu 10 sekunnissa. Hiivi hitaasti, niin papanoita ei tipu.';
    w.ms.hintT = 5;
  },

  onPower(w, pig, kind) {
    if (kind !== 'piiloudu') return false;
    pig.powerCd = 0.4;
    if (pig.hidden) { w.unhide(pig); return true; }
    const spot = w.room.hides.find((h) => !w.ms.blocked.includes(h.id) && pig.x >= h.x && pig.x < h.x + h.w && pig.y - 1 >= h.y && pig.y - 1 < h.y + h.h);
    if (!spot) { w.say(pig.x, pig.y - 20, 'ei piilopaikkaa!', '#ff9d3c', 10, 1); return true; }
    w.hidePig(pig, spot.kind, spot);
    w.ms.spot = spot.id;
    w.say(pig.x, pig.y - 20, spot.kind === 'box' ? 'hups!' : 'varjoon...', '#c9bfff', 10, 0.9);
    return true;
  },

  update(w, dt) {
    const ms = w.ms, pig = w.pig, tik = w.petsOf('tikva')[0];
    if (ms.hintT > 0) { ms.hintT -= dt; if (ms.hintT <= 0) w.hint = null; }
    if (!pig.hidden) ms.spot = null;
    ms.timer -= dt;

    if (ms.phase === 'ring') {
      if (ms.timer > 0 && Math.ceil(ms.timer) !== Math.ceil(ms.timer + dt) && ms.timer < 3.5) { w.sfx('tick'); w.say(60, 96, String(Math.ceil(ms.timer)), '#ffe14d', 16, 0.8); }
      if (ms.timer <= 0) {
        ms.phase = 'open'; ms.timer = 24; ms.calm = 0; ms.guests = 0;
        w.sfx('ovi');
        w.say(60, 100, 'Tervetuloa!', '#ffffff', 12, 1.2);
        if (!pig.hidden) {
          w.stats.seen++;
          w.say(pig.x, pig.y - 24, 'Vieras näki sinut!', '#ff9d3c', 12, 1.6);
          w.sfx('hau');
          ms.result = 'seen';
        }
        tik.gone = false; tik.x = 60; tik.y = 112; tik.state = 'patrol'; tik.route = SNIFF_ROUTE; tik.ri = 0; tik.wait = 0.6; tik.path = null;
        ms.legs = 0; ms.lastRi = 0;
        w.say(60, 92, 'Hau hau!', '#ffffff', 12, 1);
      }
    } else if (ms.phase === 'open') {
      ms.guests += dt;
      // Tikva follows the papana trail; if it leads to Taco's hiding spot, she finds him
      if (pig.hidden && tik.state === 'sniff' && Math.hypot(tik.x - pig.x, tik.y - pig.y) < 28 && !ms.result) {
        w.stats.found++;
        ms.result = 'found';
        w.unhide(pig);
        w.sfx('hau');
        w.say(tik.x, tik.y - 28, 'Löytyi!', '#ff5d5d', 14, 1.4);
        w.bump(pig, pig.x < tik.x ? -30 : 30, 0, 0.6);
        ms.timer = Math.min(ms.timer, 2);
      }
      if (tik.ri !== ms.lastRi) { ms.legs++; ms.lastRi = tik.ri; }
      const walkDone = ms.legs >= SNIFF_ROUTE.length && tik.state === 'patrol';
      if (walkDone || ms.result === 'found' && ms.timer <= 0 || ms.timer <= 0) {
        ms.phase = 'after'; ms.timer = 2.4;
        if (!ms.result) { w.say(tik.x, tik.y - 26, 'hmm?', '#ffffff', 12, 1); w.sparkle(pig.x, pig.y - 8); w.sfx('sydan'); }
      }
    } else if (ms.phase === 'after') {
      if (ms.timer <= 0) {
        // guests go in, someone tidies up, a bag lands on the used hiding spot
        tik.gone = true;
        w.papanat.length = 0;
        if (pig.hidden && ms.spot) {
          const h = w.room.hides.find((x) => x.id === ms.spot);
          w.unhide(pig);
          ms.blocked.push(ms.spot);
          w.addItem('bag', h.x + h.w / 2, h.y + h.h - 4);
          w.say(pig.x, pig.y - 22, 'Laukku tuli tähän!', '#c9bfff', 10, 1.5);
        }
        ms.round++;
        ms.result = null;
        if (ms.round > ROUNDS) { w.win(); return; }
        ms.phase = 'ring'; ms.timer = RING;
        w.sfx('ovikello');
        w.say(60, 100, 'DING DONG!', '#ffe14d', 15, 1.6);
        w.hint = ms.round === 2 ? 'Taas! Etsi uusi piilopaikka.' : 'Viimeinen vieras!';
        ms.hintT = 3;
      }
    }
  },

  drawFloor(g, w) {
    // guests' shoes walk in when the door is open
    const ms = w.ms;
    if (ms.phase !== 'open') return;
    const k = Math.min(1, ms.guests / 2.5);
    const shoe = (x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 10, 5); g.fillRect(x + 7, y - 2, 4, 3); g.fillStyle = '#1b1630'; g.fillRect(x, y + 4, 11, 1); };
    const step = Math.floor(ms.guests * 3) % 2;
    shoe(48, Math.round(104 + k * 20 + (step ? 2 : 0)), '#2e2b38');
    shoe(62, Math.round(104 + k * 20 + (step ? 0 : 2)), '#2e2b38');
  },

  marks(w) {
    if (w.ms.phase !== 'ring') return [];
    return w.room.hides.filter((h) => !w.ms.blocked.includes(h.id)).map((h) => [h.x + h.w / 2, h.y + 2, '#fff5b0']);
  },

  labels(w) {
    if (w.ms.phase !== 'ring' || w.pig.hidden) return [];
    return w.room.hides.filter((h) => !w.ms.blocked.includes(h.id)).map((h) => [h.x + h.w / 2, h.y - 2, h.name, '#c9bfff', 9]);
  },

  hud(w) {
    const ms = w.ms, pig = w.pig;
    const obj = ms.phase === 'ring' ? 'Vieraita tulossa! Piiloudu ennen kuin ovi aukeaa.' : ms.phase === 'open' ? 'Pysy piilossa! Tikva nuuskii papanoita.' : ms.result === 'found' ? 'Tikva löysi sinut papanoiden avulla!' : 'Vieraat menevät sisään...';
    return {
      obj,
      clock: ms.phase === 'ring' ? `0:${String(Math.max(0, Math.ceil(ms.timer))).padStart(2, '0')}` : 'ovi auki',
      progress: Array.from({ length: ROUNDS }, (_, i) => ({ icon: '🔔', got: i < ms.round - 1 })),
      meters: [{ label: 'PIILOSSA', text: pig.hidden ? 'kyllä' : 'ei' }, { label: 'PAPANAT', text: `${w.papanat.length}` }],
    };
  },
};
