export function initNavigation() {
  const sidebar = document.querySelector('#sidebar');
  const overlay = document.querySelector('#mobile-overlay');
  const toggle = document.querySelector('#menu-toggle');
  const close = () => { sidebar.classList.remove('open'); overlay.classList.remove('show'); };
  toggle?.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('show');
  });
  overlay?.addEventListener('click', close);
  sidebar?.querySelectorAll('a').forEach(link => link.addEventListener('click', close));
}
