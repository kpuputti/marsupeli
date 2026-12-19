// Menu screens (DOM). Expanded in milestone 2.
export class Screens {
  constructor(app) { this.app = app; this.root = app.uiEl; this.animate = null; }
  clear() { this.root.innerHTML = ''; this.animate = null; }
  show(name) {
    const app = this.app;
    this.animate = null;
    if (name === 'select') {
      this.root.innerHTML = `<div class="screen sel"><div class="sel-logo">MARSUPELI</div>
        ${['toto', 'chico', 'taco'].map((n) => `<button class="sel-btn" data-pig="${n}">${n}</button>`).join('')}</div>`;
      this.root.querySelectorAll('[data-pig]').forEach((b) => b.addEventListener('click', () => app.roam('olohuone', b.dataset.pig)));
    } else if (name === 'pause') {
      this.root.innerHTML = `<div class="screen pausebox"><button class="sel-btn" data-a="resume">Jatka</button><button class="sel-btn" data-a="quit">Lopeta</button></div>`;
      this.root.querySelector('[data-a=resume]').addEventListener('click', () => app.resume());
      this.root.querySelector('[data-a=quit]').addEventListener('click', () => app.goto('select'));
    }
  }
}
