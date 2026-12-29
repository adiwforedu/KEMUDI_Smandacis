const pageNames = {
  dashboard: 'Dashboard', academic: 'Identitas Akademik',
  planning: 'Perencanaan Pembelajaran', schedule: 'Jadwal Mengajar',
  attendance: 'Presensi', journal: 'Jurnal Mengajar',
  assessment: 'Asesmen', grades: 'Pengolahan Nilai',
  materials: 'Bank Materi', portfolio: 'Portofolio Guru',
  reports: 'Pusat Laporan', settings: 'Pengaturan Sistem'
};

export function initRouter() {
  const title = document.querySelector('#page-title');
  const content = document.querySelector('#app-content');
  const render = () => {
    const page = location.hash.replace('#', '') || 'dashboard';
    const valid = Object.hasOwn(pageNames, page) ? page : 'dashboard';
    title.textContent = pageNames[valid];
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.toggle('active', link.dataset.page === valid);
    });
    if (valid !== 'dashboard') {
      content.innerHTML = `<section class="page-placeholder panel">
        <span class="eyebrow">MODUL TEACHER WORKSPACE</span>
        <h1>${pageNames[valid]}</h1>
        <p>Kerangka modul sudah disiapkan. Form, tabel, alur data, dan integrasi backend akan dibangun pada tahap implementasi modul.</p>
        <a class="text-link" href="#dashboard">← Kembali ke Dashboard</a>
      </section><footer class="footer">TEACHER WORKSPACE • Integrated Teacher &amp; Student Platform</footer>`;
    } else {
      location.reload();
    }
  };
  window.addEventListener('hashchange', render);
  if (location.hash && location.hash !== '#dashboard') render();
}
