import { initRouter } from './core/router.js';
import { initNavigation } from './components/navigation.js';

document.addEventListener('DOMContentLoaded', () => {
  initRouter();
  initNavigation();
});
