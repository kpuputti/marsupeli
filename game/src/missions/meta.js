// Mission facts from the storyboard (angled.js MISSIONS), in play order.
export const META = [
  { id: 'heinavarkaus', n: 1, title: 'Heinävarkaus', pig: 'taco', pets: 'Tikva, Pulla', room: 'olohuone', hat: 'pipo', opens: 'keittio', objective: 'Hae heinät ikkunan alta ja palaa häkkiin. Tikva vahtii!' },
  { id: 'kurkkuryosto', n: 2, title: 'Kurkkuryöstö', pig: 'chico', pets: 'Pulla', room: 'keittio', hat: 'kokki', opens: 'lastenhuone', objective: 'Vie vihannekset laatikosta kotipesään. Pulla nukkuu tiellä.' },
  { id: 'kultainenporkkana', n: 3, title: 'Kultainen porkkana', pig: 'toto', pets: 'Pilli', room: 'lastenhuone', hat: 'merirosvo', opens: 'sohvanalus', objective: 'Hae porkkana kirjapinon päältä. Pilli haluaa leikkiä!' },
  { id: 'sohvanalla', n: 4, title: 'Sohvan alla', pig: 'toto', pets: 'Taika', room: 'sohvanalus', hat: 'lippis', opens: 'eteinen', objective: 'Etsi kolikko ja sukka pölypallojen seasta.' },
  { id: 'ovikello', n: 5, title: 'Ovikello soi!', pig: 'taco', pets: 'Tikva', room: 'eteinen', hat: 'synttari', opens: 'makuuhuone', objective: 'Vieraita tulossa! Piiloudu ennen kuin ovi aukeaa.' },
  { id: 'leikkitunti', n: 6, title: 'Pillin leikkitunti', pig: 'any', pets: 'Pilli, Pulla', room: 'makuuhuone', hat: 'seppele', opens: 'piha', objective: 'Johdata Pilli lankakerän luo.' },
  { id: 'voikukkajahti', n: 7, title: 'Voikukkajahti', pig: 'chico', pets: 'Taika', room: 'piha', hat: 'kruunu', opens: 'talo', objective: 'Vie 5 voikukkaa kotipesään. Älä syö niitä!' },
  { id: 'kotiin', n: 8, title: 'Kotiin ennen lapsia', pig: 'all', pets: 'Kaikki', room: 'talo', hat: 'tonttu', opens: 'sauna', objective: 'Kaikki kolme häkkiin ennen kuin lapset tulevat!' },
];

export const ROOM_NAMES = {
  olohuone: 'Olohuone', keittio: 'Keittiö', lastenhuone: 'Lastenhuone', sohvanalus: 'Sohvan alus', eteinen: 'Eteinen',
  makuuhuone: 'Makuuhuone', piha: 'Piha', talo: 'Koko talo', sauna: 'Sauna',
};

export const CAST = {
  toto: { name: 'Tortilla', nick: 'Toto', tag: 'Äänekäs seikkailija', ab: 'VINGU!', abTxt: 'kova vinkaisu harhauttaa koirat', warn: 'Kova ääni herättää eläimet', stats: [3, 1, 3] },
  chico: { name: 'Chico', nick: '', tag: 'Hiljainen pomo', ab: 'POMOTA', abTxt: 'tuijotus siirtää muut tieltä', warn: 'Ahmii ja saa mahakivun', stats: [2, 3, 2] },
  taco: { name: 'Taco', nick: '', tag: 'Ujo piilottelija', ab: 'PIILOUDU', abTxt: 'katoaa varjoihin ja laatikoihin', warn: 'Papanoita tulee koko ajan', stats: [1, 2, 1] },
};
export const STATS = ['Nopeus', 'Hiljaisuus', 'Rohkeus'];
