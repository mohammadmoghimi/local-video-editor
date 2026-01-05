import { renderHomePage } from './pages/home.js';
import { renderTrimPage } from './pages/trim.js';
import { renderSpeedPage } from './pages/speed.js';
import { renderOverlayPage } from './pages/overlay.js';

const routes = {
  '/home': renderHomePage,
  '/trim': renderTrimPage,
  '/speed': renderSpeedPage,
  '/overlay': renderOverlayPage,
};

export function router() {
  const path = window.location.pathname;
  const render = routes[path] || renderHomePage;
  render();
}
