import './style.css';
import { App, installDebug } from './app.js';

const app = new App();
if (new URLSearchParams(location.search).has('debug')) installDebug(app);
document.fonts?.load("16px 'Pixelify Sans'").finally(() => app.start());
