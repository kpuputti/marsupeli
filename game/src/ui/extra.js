// Hat wardrobe and house map. Filled in by milestone 8.
import { MISSIONS } from '../missions/index.js';

export const HAT_ORDER = ['fedora', ...MISSIONS.map((m) => m.hat), 'kulta'];

export function wardrobeScreen(screens) {
  screens.render('<div class="topnav"><button class="back" data-go="select">◂</button></div><div class="sel-logo">HATTUKAAPPI</div><div class="sel-title">Tulossa pian</div>', 'sel');
  screens.on('[data-go]', (el) => screens.app.goto(el.dataset.go));
}
export function mapScreen(screens) {
  screens.render('<div class="topnav"><button class="back" data-go="select">◂</button></div><div class="sel-logo">TALO</div><div class="sel-title">Tulossa pian</div>', 'sel');
  screens.on('[data-go]', (el) => screens.app.goto(el.dataset.go));
}
