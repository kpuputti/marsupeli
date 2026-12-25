// Tikva, the brown Finnish Lapphund. Patrols, notices visible guinea pigs and
// herds them back to the cage. Stops to sniff any papana (nuuh nuuh).
// In the finale she is a helper: herding is what you want there.
import { walkTo, distTo } from './common.js';

export const tikva = {
  init: (o) => ({ route: o.route || [], ri: 0, sight: o.sight ?? 44, smell: o.smell ?? 58, sniffTime: o.sniffTime ?? 2.8, speed: o.speed ?? 20, state: 'patrol', alarm: 0, helper: !!o.helper, wait: 0 }),

  update(p, w, dt) {
    p.t += dt;
    if (p.gone) return;
    p.moving = false;
    const pig = w.pig;
    const home = w.zone('home');
    const homePt = home ? [home.x + home.w / 2, home.y + home.h / 2 + 2] : [p.x, p.y];

    // papana nearby? Sniffing beats everything except an ongoing herd.
    if (p.state !== 'herd' && p.state !== 'sniff' && p.state !== 'backoff' && !p.helper && !p.gone) {
      const pap = w.papanat.find((q) => !q.sniffed && Math.hypot(q.x - p.x, q.y - p.y) < p.smell);
      if (pap) { p.state = 'sniff'; p.target = pap.id; p.sniffT = 0; p.sniffWalk = 0; p.alarm = 0; w.say(p.x, p.y - 26, '?', '#ffffff', 14, 0.6); }
    }

    switch (p.state) {
      case 'patrol': {
        if (p.wait > 0) { p.wait -= dt; break; }
        const wp = p.route[p.ri];
        if (wp && walkTo(p, w, wp[0], wp[1], p.helper ? 30 : p.speed, dt)) { p.ri = (p.ri + 1) % p.route.length; p.wait = 0.8; }
        break;
      }
      case 'sniff': {
        const pap = w.papanat.find((q) => q.id === p.target);
        if (!pap) { p.state = 'patrol'; break; }
        if (p.sniffT === 0 && !walkTo(p, w, pap.x + (p.x < pap.x ? -10 : 10), pap.y, 36, dt, 3)) {
          // can't get to her sniffing spot (furniture, a wall)? After a while she
          // sniffs from where she is if it's close, or gives up
          p.sniffWalk = (p.sniffWalk || 0) + dt;
          if (p.sniffWalk <= 3) break;
          if (Math.hypot(pap.x - p.x, pap.y - p.y) > 20) { pap.sniffed = true; p.state = 'patrol'; break; }
        }
        if (p.sniffT === 0) { w.sfx('nuuh'); }
        const before = p.sniffT;
        p.sniffT += dt;
        p.face = pap.x > p.x ? 1 : -1;
        if (Math.floor(before / 0.9) !== Math.floor(p.sniffT / 0.9)) w.say(p.x + p.face * 10, p.y - 24 - (Math.floor(p.sniffT / 0.9) % 2) * 5, 'nuuh', '#ffe14d', 11, 0.9);
        if (p.sniffT > p.sniffTime) { pap.sniffed = true; p.state = 'patrol'; p.wait = p.sniffTime < 1 ? 0 : 0.4; w.emit('sniffed', { papana: pap, tikva: p }); }
        break;
      }
      case 'herd': {
        if (!pig.herd) {
          // already back home (e.g. the start in mission 14): job done
          const atHome = home && w.inZone(pig, 'home');
          if (distTo(p, pig) < 14 && !pig.home && !atHome && w.visible(pig)) {
            w.herdPig(pig, homePt, 3.2);
            w.sfx('hau');
            w.say(p.x, p.y - 28, 'HAU!', '#ffffff', 14, 0.8);
            p.herding = true;
            if (!p.helper) w.stats.caught++;
            w.emit('herded', { pig: pig.name });
          } else if (p.herding || !w.visible(pig) || atHome) {
            p.herding = false; p.state = 'rest'; p.restT = p.helper ? 1.2 : 3.5; p.alarm = 0;
          } else {
            walkTo(p, w, pig.x - pig.face * 6, pig.y + 1, 62, dt, 4);
          }
        } else {
          // follow behind the guinea pig, pushing
          const tgt = pig.herd.path[pig.herd.i] || homePt;
          const ax = pig.x - tgt[0], ay = pig.y - tgt[1], d = Math.hypot(ax, ay) || 1;
          walkTo(p, w, pig.x + (ax / d) * 14, pig.y + (ay / d) * 8, 60, dt, 2);
        }
        break;
      }
      case 'rest': {
        p.restT -= dt;
        if (p.restT <= 0) p.state = 'patrol';
        else if (p.route.length) walkTo(p, w, p.route[p.ri][0], p.route[p.ri][1], 18, dt);
        break;
      }
      case 'backoff': {
        p.backT -= dt;
        const ax = p.x - (p.from?.[0] ?? pig.x), ay = p.y - (p.from?.[1] ?? pig.y), d = Math.hypot(ax, ay) || 1;
        w.move(p, (ax / d) * 40 * dt, (ay / d) * 30 * dt, [14, 4]);
        p.moving = true;
        if (Math.abs(ax) > 1) p.face = ax > 0 ? -1 : 1; // keeps looking at the pig
        if (p.backT <= 0) { p.state = 'rest'; p.restT = 1.5; }
        break;
      }
    }

    // noticing
    if (p.state === 'patrol' || p.state === 'alert' || (p.helper && p.state === 'rest' && false)) {
      // a pig already home (the basket, the nest) is left alone
      const sees = w.visible(pig) && !pig.herd && !(home && w.inZone(pig, 'home')) && distTo(p, pig) < p.sight && w.status === 'play' && !p.noHerd;
      if (sees) {
        p.alarm = Math.min(1, p.alarm + dt * (p.helper ? 2 : distTo(p, pig) < 22 ? 1.5 : 0.85));
        p.face = pig.x > p.x ? 1 : -1;
        if (p.state !== 'alert') { p.state = 'alert'; if (!p.helper) w.say(p.x, p.y - 28, '?', '#ffffff', 14, 0.7); }
        if (p.alarm >= 1) {
          p.state = 'herd'; p.herding = false;
          if (!p.helper) w.say(p.x, p.y - 28, '!', '#ff5d5d', 18, 0.8);
          else w.say(p.x, p.y - 28, 'Paimennan!', '#7fe0ff', 11, 1);
        }
      } else {
        p.alarm = Math.max(0, p.alarm - dt * 0.45);
        if (p.state === 'alert' && p.alarm <= 0.05) p.state = 'patrol';
      }
    }
    if (!p.helper) w.alarm = Math.max(...w.petsOf('tikva').filter((q) => !q.helper).map((q) => q.state === 'herd' ? 1 : q.alarm));
  },

  react(p, w, kind, pig) {
    if (kind === 'vingu' || kind === 'pomota') {
      if (p.helper) return;
      if (pig.herd && p.state === 'herd') { pig.herd = null; }
      p.state = 'backoff'; p.backT = 1.4; p.from = [pig.x, pig.y]; p.alarm = 0;
      w.say(p.x, p.y - 28, kind === 'vingu' ? 'vau?' : 'öö...', '#c9bfff', 11, 0.9);
    }
  },
};
