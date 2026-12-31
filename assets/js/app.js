import { initRouter } from './core/router.js';
import { initNavigation } from './components/navigation.js';

export function applyBrandSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem('tw:settings-draft') || '{}');
    const brand = saved.brand || {};
    if (brand.appName) {
      document.title = brand.appName;
      const sideBrand = document.querySelector('.brand strong, .sidebar-brand strong, .brand-name');
      if (sideBrand) sideBrand.textContent = brand.appName;
      const sideSub = document.querySelector('.brand small, .sidebar-brand small');
      if (sideSub && brand.subName) sideSub.textContent = brand.subName;
      const crumbBrand = document.querySelector('.topbar-crumb strong, .breadcrumb-root');
      if (crumbBrand) crumbBrand.textContent = brand.appName;
    }
    if (brand.logoUrl) {
      const mark = document.querySelector('.brand-mark, .sidebar-brand .brand-icon');
      if (mark) mark.innerHTML = `<img src="${brand.logoUrl}" alt="Logo" style="width:100%;height:100%;object-fit:cover;border-radius:8px">`;
    }
  } catch {}
}

document.addEventListener('DOMContentLoaded', () => {
  applyBrandSettings();
  initRouter();
  initNavigation();
});
