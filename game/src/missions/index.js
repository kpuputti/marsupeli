// Mission registry, in play order.
export const MISSIONS = [];
export const missionById = (id) => MISSIONS.find((m) => m.id === id);

// Free roaming in an unlocked room: no goal, the room's pets idle about.
export function freeRoam(room) {
  return {
    free: true,
    kicker: 'VAPAA KULJESKELU',
    title: room.name,
    objective: 'Tutki rauhassa. Ei kiirettä!',
    setup(w) { room.freeSetup?.(w); },
    hud: () => ({ clock: '' }),
  };
}
