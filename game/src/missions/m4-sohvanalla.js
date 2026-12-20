// Mission 4 · Sohvan alla (Toto). Find the lost coin and sock among the dust
// bunnies under the sofa, then get out. Taika's nose pokes in from the front;
// a lick means MÄRKÄ (slow). One VINGU! sends her away for a while.
import { EDGE } from '../world/rooms/sohvanalus.js';

const TARGET = 100;
const BUNNIES = [[24, 120], [52, 116], [88, 122], [100, 150], [36, 150], [80, 176], [28, 204], [64, 214], [96, 210], [44, 182]];
const JUNK = ['lego', 'button', null, null, 'lego', null, 'button', null];
const NAMES = { coin: 'Kolikko!', sock: 'Sukka!', lego: 'legopala', button: 'nappi' };

export default {
  id: 'sohvanalla',
  powerTip: { toto: 'ajaa Taikan kuonon pois hetkeksi.' },
  bonuses: [
    { id: 'dry', fi: 'Taika ei nuolaise sinua', check: (w) => w.stats.licked === 0 },
    { id: 'fast', fi: `Alle ${Math.floor(TARGET / 60)}:${String(TARGET % 60).padStart(2, '0')}`, check: (w) => w.t < TARGET },
  ],

  setup(w) {
    // what hides under which dust bunny changes from game to game
    const order = BUNNIES.map((_, i) => i).sort(() => w.rng() - 0.5);
    const contents = [];
    contents[order[0]] = 'coin';
    contents[order[1]] = 'sock';
    let j = 0;
    for (let i = 0; i < BUNNIES.length; i++) if (!contents[i]) contents[i] = JUNK[j++ % JUNK.length];
    BUNNIES.forEach(([x, y], i) => w.addItem('dust', x, y, { bunny: true, hides: contents[i] }));
    w.addPet('nose', 60, EDGE, { edge: EDGE, firstAt: 6, maxDepth: 50 });
    w.ms = { found: [], tips: 0, hintT: 5, noisePerVingu: 0.25 };
    w.hint = 'Pimeää! Tönäise pölypalloja ja etsi kolikko ja sukka.';
  },

  update(w, dt) {
    const ms = w.ms, pig = w.pig;
    if (ms.hintT > 0) { ms.hintT -= dt; if (ms.hintT <= 0) w.hint = null; }
    const tip = (n, text, secs = 4) => { if (ms.tips < n) { ms.tips = n; w.hint = text; ms.hintT = secs; } };
    w.noise = Math.max(0, w.noise - dt * 0.05);

    for (const it of w.items) {
      if (!it.bunny || it.taken) continue;
      if (Math.abs(it.x - pig.x) < 9 && Math.abs(it.y - pig.y) < 6) {
        it.taken = true;
        w.puff(it.x, it.y - 4, '#8d86a3', 12, 22);
        w.sfx('poof');
        if (it.hides === 'coin' || it.hides === 'sock') {
          ms.found.push(it.hides);
          w.sfx('wheek'); w.sfx('sydan'); w.sparkle(it.x, it.y - 6);
          w.say(it.x, it.y - 18, NAMES[it.hides], '#ffe14d', 13, 1.3);
          if (ms.found.length === 2) tip(3, 'Löysit molemmat! Nyt ulos sohvan alta (vasemmalle).', 5);
        } else if (it.hides) {
          w.addItem(it.hides, it.x, it.y);
          w.say(it.x, it.y - 18, NAMES[it.hides], '#c9bfff', 11, 1);
        } else {
          w.say(it.x, it.y - 16, w.rng() < 0.5 ? 'PÖLLÄYS!' : 'atsii!', '#b3adc7', 11, 1);
        }
      }
    }
    const n = w.petsOf('nose')[0];
    if (n.state === 'in' && n.depth > 20) tip(1, 'Taikan kuono! Paina VINGU!, niin se lähtee pois.', 4);
    if (pig.wet > 0) tip(2, 'SLURP! Märkä marsu on hidas hetken.', 3);
    if (ms.found.length === 2 && w.inZone(pig, 'exit')) w.win();
  },

  marks(w) {
    if (w.ms.found.length === 2) return [[10, 160], [12, 176, '#fff5b0']];
    return [];
  },

  labels(w) {
    const out = [];
    if (w.ms.found.length === 2) out.push([14, 146, 'ulos', '#ffe14d', 11]);
    return out;
  },

  // darkness with a little light around Toto and from the front edge
  drawOver(g, w, R) {
    const vh = R.viewH, cy = Math.round(R.cam.y);
    let c = this._dark;
    if (!c || c.height !== vh) {
      c = this._dark = document.createElement('canvas');
      c.width = 120; c.height = vh;
    }
    const d = c.getContext('2d');
    d.globalCompositeOperation = 'source-over';
    d.clearRect(0, 0, 120, vh);
    d.fillStyle = 'rgba(8,6,18,0.82)';
    d.fillRect(0, 0, 120, vh);
    d.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, a = 1) => {
      const gr = d.createRadialGradient(x, y, r * 0.35, x, y, r);
      gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      d.fillStyle = gr; d.beginPath(); d.arc(x, y, r, 0, Math.PI * 2); d.fill();
    };
    const pig = w.pig;
    hole(pig.x, pig.y - 6 - cy, 38);
    const edgeY = EDGE - cy;
    const gr = d.createLinearGradient(0, edgeY - 46, 0, edgeY);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.9)');
    d.fillStyle = gr; d.fillRect(0, edgeY - 46, 120, 60);
    d.fillStyle = 'rgba(0,0,0,1)'; d.fillRect(0, edgeY + 4, 120, vh);
    hole(8, 168 - cy, 22, 0.7);
    // faint glints on unchecked dust bunnies so you can find them
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(c, 0, 0);
    const k = Math.floor(R.time * 3);
    g.fillStyle = '#8d86a3';
    for (const it of w.items) if (it.bunny && !it.taken && (k + it.id) % 4 === 0) g.fillRect(Math.round(it.x), Math.round(it.y - 6 - cy), 1, 1);
    g.restore();
  },

  hud(w) {
    const n = w.petsOf('nose')[0];
    return {
      obj: w.ms.found.length === 2 ? 'Ulos sohvan alta vasemmalle!' : 'Etsi kolikko ja sukka pölypallojen seasta.',
      progress: [{ icon: w.ms.found.includes('coin') ? '🪙' : '?', got: w.ms.found.includes('coin') }, { icon: w.ms.found.includes('sock') ? '🧦' : '?', got: w.ms.found.includes('sock') }],
      meters: [
        { label: 'MELU', value: w.noise, color: '#ff9d3c', note: n.state === 'in' ? 'Taika nuuskii!' : '' },
        ...(w.pig.wet > 0 ? [{ label: 'TILA', text: `MÄRKÄ · hidas ${Math.ceil(w.pig.wet)} s` }] : []),
      ],
    };
  },
};
