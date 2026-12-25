// Mission facts from the storyboard (angled.js MISSIONS and chapter2.js
// MISSIONS2), in play order. ch: chapter (1 summer/autumn, 2 winter).
// diff: difficulty 1-5 as in the storyboard's curve. opens: a room id or a list.
export const META = [
  { id: 'heinavarkaus', n: 1, ch: 1, diff: 1, title: 'Heinävarkaus', pig: 'taco', pets: 'Tikva, Pulla', room: 'olohuone', hat: 'pipo', opens: 'keittio', objective: 'Hae heinät ikkunan alta ja palaa häkkiin. Tikva vahtii!' },
  { id: 'kurkkuryosto', n: 2, ch: 1, diff: 1, title: 'Kurkkuryöstö', pig: 'chico', pets: 'Pulla', room: 'keittio', hat: 'kokki', opens: 'lastenhuone', objective: 'Vie vihannekset laatikosta kotipesään. Pulla nukkuu tiellä.' },
  { id: 'kultainenporkkana', n: 3, ch: 1, diff: 2, title: 'Kultainen porkkana', pig: 'toto', pets: 'Pilli', room: 'lastenhuone', hat: 'merirosvo', opens: 'sohvanalus', objective: 'Hae porkkana kirjapinon päältä. Pilli haluaa leikkiä!' },
  { id: 'sohvanalla', n: 4, ch: 1, diff: 2, title: 'Sohvan alla', pig: 'toto', pets: 'Taika', room: 'sohvanalus', hat: 'lippis', opens: 'eteinen', objective: 'Etsi kolikko ja sukka pölypallojen seasta.' },
  { id: 'ovikello', n: 5, ch: 1, diff: 2, title: 'Ovikello soi!', pig: 'taco', pets: 'Tikva', room: 'eteinen', hat: 'synttari', opens: 'makuuhuone', objective: 'Vieraita tulossa! Piiloudu ennen kuin ovi aukeaa.' },
  { id: 'leikkitunti', n: 6, ch: 1, diff: 3, title: 'Pillin leikkitunti', pig: 'any', pets: 'Pilli, Pulla', room: 'makuuhuone', hat: 'seppele', opens: 'piha', objective: 'Johdata Pilli lankakerän luo.' },
  { id: 'voikukkajahti', n: 7, ch: 1, diff: 2, title: 'Voikukkajahti', pig: 'chico', pets: 'Taika', room: 'piha', hat: 'kruunu', opens: 'talo', objective: 'Vie 5 voikukkaa kotipesään. Älä syö niitä!' },
  { id: 'kotiin', n: 8, ch: 1, diff: 3, title: 'Kotiin ennen lapsia', pig: 'all', pets: 'Kaikki', room: 'talo', hat: 'tonttu', opens: ['sauna', 'lasikuisti'], objective: 'Kaikki kolme häkkiin ennen kuin lapset tulevat!' },
  // Luku 2 · Talvi
  { id: 'koputus', n: 9, ch: 2, diff: 2, title: 'Kuka koputtaa?', pig: 'toto', pets: 'Toopertti, Pilli', room: 'lasikuisti', hat: 'tintti', opens: 'tyohuone', objective: 'Kerää 4 siementä. Pilli vahtii, Toopertti koputtaa.' },
  { id: 'nuuskija', n: 10, ch: 2, diff: 2, title: 'Nuuskija', pig: 'taco', pets: 'Simo, Pulla', room: 'tyohuone', hat: 'etsiva', opens: 'kylpyhuone', objective: 'Hae heinäkuutiot pöydän alta. Simo haluaa tutustua!' },
  { id: 'liukas', n: 11, ch: 2, diff: 3, title: 'Liukas lattia', pig: 'chico', pets: 'Taika, Simo', room: 'kylpyhuone', hat: 'suihku', opens: 'ullakko', objective: 'Vie 3 kurkkuviipaletta pyykkikoriin. Lattia on liukas!' },
  { id: 'aarre', n: 12, ch: 2, diff: 3, title: 'Ullakon aarre', pig: 'any', pets: 'Pilli, Simo', room: 'ullakko', hat: 'otsalamppu', opens: 'etupiha', objective: 'Etsi 3 joulukoristetta pimeältä ullakolta.' },
  { id: 'lumiukko', n: 13, ch: 2, diff: 4, title: 'Lumiukon nenä', pig: 'toto', pets: 'Toopertti, Taika', room: 'etupiha', hat: 'karvalakki', opens: 'autotalli', objective: 'Hae lumiukon porkkananenä ennen Tooperttia!' },
  { id: 'sokkelo', n: 14, ch: 2, diff: 4, title: 'Autotallin sokkelo', pig: 'taco', pets: 'Tikva, Taika, Simo', room: 'autotalli', hat: 'kypara', opens: 'kellari', objective: 'Hae heinäsäkki sokkelon toiselta puolelta.' },
  { id: 'porkkanat', n: 15, ch: 2, diff: 4, title: 'Kellarin porkkanat', pig: 'chico', pets: 'Tikva, Toopertti, Pulla', room: 'kellari', hat: 'porkkana', opens: 'joulutalo', objective: 'Nyhdä 5 porkkanaa hiekasta. Älä syö niitä!' },
  { id: 'jouluaamu', n: 16, ch: 2, diff: 5, title: 'Jouluaamu', pig: 'all', pets: 'Kaikki', room: 'joulutalo', hat: 'poro', opens: null, objective: 'Kolme lahjaa kuusen alle ennen kuin lapset heräävät!' },
];
export const opensOf = (m) => (m.opens == null ? [] : Array.isArray(m.opens) ? m.opens : [m.opens]);

export const CHAPTERS = [
  { n: 1, name: 'Luku 1 · Kesä', first: 1, last: 8 },
  { n: 2, name: 'Luku 2 · Talvi', first: 9, last: 16 },
];

export const ROOM_NAMES = {
  olohuone: 'Olohuone', keittio: 'Keittiö', lastenhuone: 'Lastenhuone', sohvanalus: 'Sohvan alus', eteinen: 'Eteinen',
  makuuhuone: 'Makuuhuone', piha: 'Piha', talo: 'Koko talo', sauna: 'Sauna',
  lasikuisti: 'Lasikuisti', tyohuone: 'Työhuone', kylpyhuone: 'Kylpyhuone', ullakko: 'Ullakko', etupiha: 'Etupiha',
  autotalli: 'Autotalli', kellari: 'Kellari', joulutalo: 'Joulutalo',
};

// Hearts for the golden hats: the golden hat stays at 24 (chapter 1's total),
// the golden Christmas star needs all 48.
export const GOLD_HEARTS = 24;
export const ALL_HEARTS = META.length * 3;
// Secret hat for dropping lots of papanat (not part of the hearts).
export const PAPANA_CROWN = 1000;

export const CAST = {
  toto: { name: 'Tortilla', nick: 'Toto', tag: 'Äänekäs seikkailija', ab: 'VINGU!', abTxt: 'kova vinkaisu harhauttaa koirat', warn: 'Kova ääni herättää eläimet', stats: [3, 1, 3] },
  chico: { name: 'Chico', nick: '', tag: 'Hiljainen pomo', ab: 'POMOTA', abTxt: 'tuijotus siirtää muut tieltä', warn: 'Ahmii ja saa mahakivun', stats: [2, 3, 2] },
  taco: { name: 'Taco', nick: '', tag: 'Ujo piilottelija', ab: 'PIILOUDU', abTxt: 'katoaa varjoihin ja laatikoihin', warn: 'Papanoita tulee koko ajan', stats: [1, 2, 1] },
};
export const STATS = ['Nopeus', 'Hiljaisuus', 'Rohkeus'];

// Character screen facts (storyboard chapter2.js CHARS). met: the mission
// where you first meet them (0 = from the start).
export const CHARS = [
  { id: 'toto', name: 'Tortilla “Toto”', short: 'Toto', sp: 'Marsu', tag: 'Äänekäs seikkailija', met: 0,
    luonne: 'Rohkea ja kova äänisin. Menee aina ensimmäisenä.', peli: 'VINGU! harhauttaa koirat, mutta innostaa Pillin.', vinkki: 'Nopein marsu. Varo MELU-mittaria.' },
  { id: 'chico', name: 'Chico', short: 'Chico', sp: 'Marsu', tag: 'Hiljainen pomo', met: 0,
    luonne: 'Pomottaa sanomatta sanaakaan. Rakastaa ruokaa.', peli: 'POMOTA siirtää muut tieltä, Pullankin.', vinkki: 'Vie ruoka kotiin, älä ahmi.' },
  { id: 'taco', name: 'Taco', short: 'Taco', sp: 'Marsu', tag: 'Ujo piilottelija', met: 0,
    luonne: 'Ujo ja varovainen. Papanoita riittää aina.', peli: 'PIILOUDU varjoon, laatikkoon tai sohvan alle.', vinkki: 'Papanat houkuttelevat koirat, mutta näyttävät reittisi.' },
  { id: 'tikva', name: 'Tikva', short: 'Tikva', sp: 'Lapinkoira', tag: 'Paimen', met: 1,
    luonne: 'Tarkka ja ahkera. Haluaa kaikki marsut häkkiin.', peli: 'Paimentaa sinut takaisin häkille.', vinkki: 'Pudota PAPANA: nuuh nuuh!' },
  { id: 'pulla', name: 'Pulla', short: 'Pulla', sp: 'Kissa', tag: 'Unikeko', met: 1,
    luonne: 'Pörröinen ja laiska. Nukkuu aina tiellä.', peli: 'Ei liiku mihinkään. Sähisee Simolle.', vinkki: 'Kierrä tai POMOTA.' },
  { id: 'pilli', name: 'Pilli', short: 'Pilli', sp: 'Kissa', tag: 'Leikkijä', met: 3,
    luonne: 'Leikkisä ja nopea. Jahtaa kaikkea, mikä liikkuu.', peli: 'Jahtaa, läpsii ja vierittää leluja.', vinkki: 'Lankakerä pitää hänet kiireisenä.' },
  { id: 'taika', name: 'Taika', short: 'Taika', sp: 'Kultainennoutaja', tag: 'Nuolija', met: 4,
    luonne: 'Iso, valkoinen ja ihan liian ystävällinen.', peli: 'Nuolee: MÄRKÄ hidastaa 3 sekuntia.', vinkki: 'Yksi VINGU! ja hän perääntyy.' },
  { id: 'toopertti', name: 'Toopertti', short: 'Toopertti', sp: 'Sinitiainen', tag: 'Koputtaja', met: 9,
    luonne: 'Utelias pikkulintu. Haluaa kovasti sisään.', peli: 'Koputtaa ikkunaan: kop kop kop! Kaikki lemmikit ryntäävät katsomaan.', vinkki: 'Koputus on tilaisuutesi. VINGU! kutsuu hänet lähimpään ikkunaan.' },
  { id: 'simo', name: 'Simo', short: 'Simo', sp: 'Brasilianterrieri', tag: 'Ujo nuuskija', met: 10,
    luonne: 'Utelias mutta ujo. Käy nuuskimassa ihan kaikki.', peli: 'Nuuskaisu pysäyttää sinut 2 sekunniksi. Nuuskii myös muita lemmikkejä.', vinkki: 'Vie hänet toisen lemmikin luo. Kova ääni tai Pullan sähinä ajaa hänet piiloon.' },
];
// pets you can meet (everyone but the guinea pigs)
export const PET_IDS = CHARS.filter((c) => c.met > 0).map((c) => c.id);
