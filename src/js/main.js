import { router } from './router.js';

window.addEventListener('DOMContentLoaded', () => {
  router();
});

// Handle clicks on links with data-link
document.addEventListener('click', (e) => {
  if (e.target.matches('[data-link]')) {
    e.preventDefault();
    history.pushState(null, '', e.target.href);
    router();
  }
});

// Handle back/forward navigation
window.addEventListener('popstate', router);
