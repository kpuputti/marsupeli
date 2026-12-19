import { World } from '../../game/src/world/world.js';
import { ROOMS } from '../../game/src/world/rooms/index.js';
import { missionById } from '../../game/src/missions/index.js';
import { headless } from '../../game/src/world/bot.js';

export function startMission(id, seed = 1, pigName) {
  const m = missionById(id);
  const room = ROOMS[m.room];
  const names = m.pig === 'all' ? ['toto', 'chico', 'taco'] : [m.pig === 'any' ? pigName || 'toto' : m.pig];
  const w = new World({ room, mission: m, pigs: names.map((n) => ({ name: n, x: room.spawn[n][0], y: room.spawn[n][1] })), seed });
  return { w, step: headless(w) };
}

