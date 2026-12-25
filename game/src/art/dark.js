// A dark room drawn over the scene: a black layer with soft light holes cut
// into it. holes: [[x, y, r, strength]] in world coordinates.
let layer = null;

export function drawDark(g, R, holes, alpha = 0.84) {
  const vh = R.viewH, cy = Math.round(R.cam.y);
  if (!layer || layer.height !== vh) { layer = document.createElement('canvas'); layer.width = 120; layer.height = vh; }
  const d = layer.getContext('2d');
  d.globalCompositeOperation = 'source-over';
  d.clearRect(0, 0, 120, vh);
  d.fillStyle = `rgba(8,6,18,${alpha})`;
  d.fillRect(0, 0, 120, vh);
  d.globalCompositeOperation = 'destination-out';
  for (const [x, y, r, a = 1] of holes) {
    const gr = d.createRadialGradient(x, y - cy, r * 0.35, x, y - cy, r);
    gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    d.fillStyle = gr; d.beginPath(); d.arc(x, y - cy, r, 0, Math.PI * 2); d.fill();
  }
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.drawImage(layer, 0, 0);
  g.restore();
}
