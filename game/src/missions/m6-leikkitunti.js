// Mission 6 · Pillin leikkitunti (any guinea pig). Pilli wants to play with
// everything that moves. Run past a yarn ball with Pilli on your tail and she
// stops to play with it instead. After three yarn balls she is tired and naps
// next to Pulla on the bed. Pigs can nudge a yarn ball by walking into it.
import { rollYarn } from '../world/pets/pilli.js';
import { walkTo } from '../world/pets/common.js';

const YARNS = [['yarn', 26, 160], ['yarnBlue', 98, 196], ['yarnYellow', 26, 228]];
const PLAY_SECS = 5;

export default {
  id: 'leikkitunti',
  powerTip: {
    toto: 'säikäyttää Pillin, mutta sitten se innostuu vielä enemmän!',
    chico: 'saa Pillin jähmettymään hetkeksi.',
    taco: 'Pilli kadottaa sinut näkyvistä.',
  },
  bonuses: [
    { id: 'notCaught', fi: 'Pilli ei saa sinua kiinni', check: (w) => w.stats.caught === 0 },
    { id: 'fast', fi: 'Alle 2:00', check: (w) => w.t < 120 },
  ],

  setup(w) {
    w.addPet('pulla', 92, 124, { spots: [], zBoost: 30, noShadow: true });
    const ids = YARNS.map(([kind, x, y]) => w.addItem(kind, x, y, { rolling: false, vx: 0, vy: 0, yarnBall: true }).id);
    w.addPet('pilli', 96, 176, { home: [96, 176], range: 46, yarnReach: 22, speed: 30, yarn: ids[0], lovesYarn: true });
    w.ms = { played: [], wasPlaying: false, sleepy: false, napT: 0, tips: 0, hintT: 6 };
    w.hint = 'Pilli haluaa leikkiä! Mene lankakerän taakse ja heilu, niin Pilli juoksee kerän luo.';
  },

  update(w, dt) {
    const ms = w.ms, pig = w.pig, p = w.petsOf('pilli')[0];
    if (ms.hintT > 0) { ms.hintT -= dt; if (ms.hintT <= 0) w.hint = null; }
    const tip = (n, text, secs = 4) => { if (ms.tips < n) { ms.tips = n; w.hint = text; ms.hintT = secs; } };
    const yarns = w.items.filter((i) => i.yarnBall);

    // guinea pigs nudge resting yarn balls by walking into them
    for (const g of w.pigs) {
      if (!g.moving || g.hidden) continue;
      for (const y of yarns) {
        if (y.rolling || Math.abs(g.x + g.dir[0] * 6 - y.x) > 6 || Math.abs(g.y + g.dir[1] * 3 - y.y) > 4) continue;
        y.vx = g.dir[0] * 48; y.vy = g.dir[1] * 34; y.rolling = true; y.fromPilli = false;
        w.sfx('pomps');
        tip(2, 'Tönäisit lankakerää! Niin sen saa lähemmäs.', 3);
      }
    }
    // Pilli rolls her current yarn ball; the others roll here
    for (const y of yarns) if (y.id !== p.yarn || p.state === 'bedtime' || p.state === 'sleep') rollYarn(y, w, dt);

    if (ms.sleepy) {
      if (p.state !== 'sleep' && p.state !== 'bedtime' && p.state !== 'play') { p.state = 'bedtime'; w.say(p.x, p.y - 24, 'haukotus...', '#f29ad0', 11, 1.4); }
      if (p.state === 'bedtime') {
        const nap = w.room.napSpot;
        if (walkTo(p, w, nap[0], 158, 26, dt, 3)) {
          p.state = 'sleep'; p.x = nap[0]; p.y = nap[1]; p.zBoost = 28; p.noShadow = true; p.face = 1;
          w.say(p.x, p.y - 22, 'kehr kehr', '#f29ad0', 11, 1.6);
          w.sfx('kehrays');
          w.sparkle(p.x + 8, p.y - 10, '#ff8fb1');
        }
      }
      if (p.state === 'sleep') {
        ms.napT += dt;
        if (Math.floor((ms.napT - dt) / 1.2) !== Math.floor(ms.napT / 1.2)) w.say(p.x + 6, p.y - 16, 'z', '#ffffff', 10, 1);
        if (ms.napT > 1.6) w.win();
      }
      return;
    }

    // Pilli goes for the nearest yarn ball she hasn't played with yet
    if (p.state !== 'play') {
      let best = null, bd = Infinity;
      for (const y of yarns) {
        if (ms.played.includes(y.id)) continue;
        const d = Math.hypot(y.x - p.x, y.y - p.y);
        if (d < bd) { bd = d; best = y; }
      }
      p.yarn = best?.id ?? null;
    }
    const playing = p.state === 'play';
    if (playing && !ms.wasPlaying) {
      p.playT = PLAY_SECS;
      ms.played.push(p.yarn);
      w.sfx('sydan');
      const left = YARNS.length - ms.played.length;
      w.say(pig.x, pig.y - 26, left ? `vielä ${left}!` : 'jee!', '#ffe14d', 12, 1.2);
      tip(left === 2 ? 3 : 4, left ? `Pilli leikkii! Houkuttele se vielä ${left === 1 ? 'yhden' : 'kahden'} lankakerän luo.` : 'Pilli väsyi leikkimään.', 4);
    }
    if (!playing && ms.wasPlaying) {
      // she stays where she played, so you have to come and get her again
      p.home = [p.x, p.y];
      if (ms.played.length >= YARNS.length) ms.sleepy = true;
    }
    ms.wasPlaying = playing;
    if (p.state === 'chase') tip(1, 'Pilli jahtaa sinua! Juokse niin, että lankakerä jää väliin.', 3);
  },

  marks(w) {
    if (w.ms.sleepy) return [];
    return w.items.filter((i) => i.yarnBall && !w.ms.played.includes(i.id)).map((i) => [i.x, i.y - 8, '#ffb3e0']);
  },

  hud(w) {
    const p = w.petsOf('pilli')[0], ms = w.ms;
    const mood = { chase: 'jahtaa!', pounce: 'tassu!', play: 'leikkii', sleep: 'nukkuu', bedtime: 'väsynyt', frozen: 'jähmettyi', startled: 'IIK!' }[p.state] || 'odottaa';
    return {
      obj: ms.sleepy ? 'Pilli menee nukkumaan Pullan viereen.' : 'Johdata Pilli lankakerän luo.',
      progress: YARNS.map((_, i) => ({ icon: '🧶', got: i < ms.played.length })),
      meters: [{ label: 'PILLI', text: mood }],
    };
  },
};
