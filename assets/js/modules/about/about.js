export function renderAboutPage(container) {
  let settings = {};
  try { settings = JSON.parse(localStorage.getItem('tw:settings-draft') || '{}'); } catch {}
  const about = settings.about || {};
  const brand = settings.brand || {};
  container.innerHTML = `<section class="about-hero"><span class="eyebrow">INTEGRATED EDUCATION TECHNOLOGY</span><h1>${about.title || 'Tentang Teacher Workspace'}</h1><p>${about.description || 'Platform digital terintegrasi untuk membantu guru mengelola perencanaan, pelaksanaan, asesmen, dan administrasi pembelajaran dalam satu ruang kerja.'}</p></section>
  <section class="about-grid"><article class="panel"><span class="eyebrow">TUJUAN</span><h2>Menyederhanakan pekerjaan guru</h2><p>Mengurangi pekerjaan administratif berulang melalui data akademik yang saling terhubung dan dokumen yang dapat digunakan kembali.</p></article><article class="panel"><span class="eyebrow">PENDEKATAN</span><h2>Input once, use everywhere</h2><p>Data yang dicatat sekali dirancang agar dapat dimanfaatkan lintas modul sesuai hak akses pengguna.</p></article><article class="panel"><span class="eyebrow">PENGEMBANG</span><h2>${about.developer || 'Tim Pengembang Teacher Workspace'}</h2><p>${brand.schoolName || 'Platform pendidikan multi-sekolah'}.</p></article></section><footer class="footer">${brand.appName || 'TEACHER WORKSPACE'} • ${brand.footer || 'Integrated Teacher & Student Platform'}</footer>`;
}
