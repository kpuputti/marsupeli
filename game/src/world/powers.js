// The guinea pigs' special powers: VINGU! (Toto), POMOTA (Chico), PIILOUDU (Taco).
import { PETS } from './pets/index.js';

export function usePower(w, pig) {
  const kind = { toto: 'vingu', chico: 'pomota', taco: 'piiloudu' }[pig.name];
  if (w.mission?.onPower?.(w, pig, kind)) return;
  POWERS[kind](w, pig);
}

// pets react to a power; filter picks which ones
function tell(w, pig, kind, filter) {
  for (const pet of w.pets) if (filter(pet)) PETS[pet.kind].react?.(pet, w, kind, pig);
}

export const POWERS = {
  vingu(w, pig) {
    pig.powerCd = 1.0;
    w.sfx('vingu');
    w.say(pig.x + pig.face * 6, pig.y - 24, 'VIIIK!', '#ffe14d', 15, 1.0);
    w.ring(pig.x + pig.face * 8, pig.y - 8, '#ffe14d', 34);
    w.noise = Math.min(1, w.noise + (w.ms.noisePerVingu ?? 0.34));
    w.emit('power', { kind: 'vingu' });
    // Toopertti hears it from outside, wherever Toto is
    tell(w, pig, 'vingu', (p) => p.kind === 'toopertti' || Math.hypot(p.x - pig.x, p.y - pig.y) < 70);
  },
  pomota(w, pig) {
    pig.powerCd = 1.2;
    w.sfx('pomota');
    w.shake(0.3);
    w.say(pig.x, pig.y - 24, 'POMOTA!', '#ff5d5d', 13, 1.1);
    const [dx, dy] = pig.dir;
    w.fx.beams.push({ x: pig.x + pig.face * 5, y: pig.y - 9, dx, dy, len: 56, t: 0, life: 0.7 });
    w.emit('power', { kind: 'pomota' });
    tell(w, pig, 'pomota', (p) => {
      const px = p.x - pig.x, py = (p.y - 4) - (pig.y - 4), d = Math.hypot(px, py);
      if (d > 64) return false;
      if (d < 18) return true;
      return (px * dx + py * dy) / d > 0.45;
    });
  },
  piiloudu(w, pig) {
    pig.powerCd = 0.6;
    if (pig.hidden) { w.unhide(pig); return; }
    const spot = w.hideAt(pig);
    if (spot) {
      w.hidePig(pig, spot.kind, spot);
      w.say(pig.x, pig.y - 20, spot.kind === 'box' ? 'hups, laatikkoon!' : 'varjoon...', '#c9bfff', 10, 1.0);
    } else {
      w.hidePig(pig, 'open');
      w.say(pig.x, pig.y - 20, 'olen matto...', '#c9bfff', 10, 1.0);
    }
    w.emit('power', { kind: 'piiloudu' });
  },
};
