import './style.css';
import { App, installDebug } from './app.js';
import { blockZoom } from './engine/nozoom.js';

blockZoom();

const app = new App();
if (new URLSearchParams(location.search).has('debug')) installDebug(app);
document.fonts?.load("16px 'Pixelify Sans'").finally(() => app.start());

// offline play (built game only; the dev server should always be fresh)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  addEventListener('load', () => navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {}));
}
