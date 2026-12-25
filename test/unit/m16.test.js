import { describe, it, expect } from 'vitest';
import { walkTo, wait } from '../../game/src/world/bot.js';
import { m16Bot } from '../../game/src/world/bots/m16.js';
import { TIME } from '../../game/src/missions/m16-jouluaamu.js';
import { startMission } from './helpers.js';

const calm = (w) => { w.pets = w.pets.filter((p) => p.kind === 'pulla'); };
const gift = (w, name) => w.items.find((i) => i.gift === name);

describe('mission 16: Jouluaamu (finale)', () => {
  it('a careful bot wins with 3 hearts', () => {
    for (const seed of [1, 2, 3]) {
      const { w, step } = startMission('jouluaamu', seed);
      m16Bot(w, step);
      expect(w.status).toBe('won');
      expect(w.result.hearts).toBe(3);
      expect(w.items.filter((i) => i.placed).length).toBe(3);
    }
  });

  it('a sloppy kid who never uses powers still wins, with fewer hearts', () => {
    let fewer = 0;
    for (const seed of [1, 2, 3, 4]) {
      const { w, step } = startMission('jouluaamu', seed);
      for (let g = 0; g < 40 && w.status === 'play'; g++) {
        if (w.pig.home) { step({ x: 0, y: 0, swap: true }); continue; }
        if (w.pig.carry) { walkTo(w, 96, 132, step, 900, 3); continue; }
        const it = gift(w, w.pig.name);
        walkTo(w, it.x, it.y, step, 900, 2);
      }
      expect(w.status).toBe('won');
      if (w.result.hearts < 3) fewer++;
    }
    expect(fewer).toBeGreaterThan(0);
  });

  it('the kids wake up at 0:00 and the mission is lost', () => {
    const { w, step } = startMission('jouluaamu');
    calm(w);
    wait(w, Math.round(TIME * 60) + 10, step);
    expect(w.status).toBe('lost');
  });

  it('a pig picks up only its own present', () => {
    const { w, step } = startMission('jouluaamu');
    calm(w);
    const toto = gift(w, 'toto');
    w.pig.x = toto.x; w.pig.y = toto.y;
    wait(w, 5, step);
    expect(w.pig.carry).toBe(null);
    const own = gift(w, w.pig.name);
    w.pig.x = own.x; w.pig.y = own.y;
    wait(w, 5, step);
    expect(w.pig.carry).toBe('giftGreen');
  });

  it('your own present can be picked up even when another lies on top of it', () => {
    const { w, step } = startMission('jouluaamu');
    calm(w);
    gift(w, 'toto').x = 40; gift(w, 'toto').y = 200;
    gift(w, 'chico').x = 41; gift(w, 'chico').y = 200;
    w.pig.x = 40; w.pig.y = 200;
    wait(w, 5, step);
    expect(w.pig.carry).toBe('giftGreen');
  });

  it('a pet bump drops the present where the pig stands', () => {
    const { w, step } = startMission('jouluaamu');
    calm(w);
    const own = gift(w, w.pig.name);
    w.pig.x = own.x; w.pig.y = own.y;
    wait(w, 5, step);
    w.pig.x = 40; w.pig.y = 200; w.pig.stun = 0.5; // a bump always stuns
    w.events.push({ type: 'petBump', pig: w.pig.name });
    w.mission.update(w, 1 / 60);
    expect(w.pig.carry).toBe(null);
    expect(own.taken).toBe(false);
    expect(own.x).toBe(40);
    expect(w.stats.dropped).toBe(1);
  });

  it('every present and the tree can be reached', () => {
    const { w } = startMission('jouluaamu');
    for (const pig of w.pigs) {
      const it = gift(w, pig.name);
      expect(w.path({ x: pig.x, y: pig.y }, [it.x, it.y]), pig.name).toBeTruthy();
      expect(w.path({ x: it.x, y: it.y }, [96, 132]), pig.name).toBeTruthy();
    }
  });
});
