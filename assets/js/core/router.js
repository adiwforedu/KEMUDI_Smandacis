import { renderSettingsPage } from '../modules/settings/settings.js';
import { renderAboutPage } from '../modules/about/about.js';
import { renderDocumentCenter } from '../modules/documents/document-center.js';
import { renderAcademicPage } from '../modules/academic/academic.js';
import { renderSchedulePage } from '../modules/schedule/schedule.js';
import { renderCrudModule } from '../components/crud-module.js';

const MODULE_CONFIGS = {
  attendance: {
    eyebrow: 'OPERASIONAL HARIAN', title: 'Presensi', icon: '✓',
    description: 'Catat kehadiran peserta didik per kelas dan tanggal.',
    sheet: 'PRESENSI',
    fields: ['presensi_id', 'tanggal', 'kelas_id', 'siswa_id', 'nama_siswa', { name: 'status', options: ['Hadir', 'Sakit', 'Izin', 'Alpha'] }, 'keterangan']
  },
  journal: {
    eyebrow: 'OPERASIONAL HARIAN', title: 'Jurnal Mengajar', icon: '▧',
    description: 'Catat materi, kegiatan pembelajaran, dan refleksi harian.',
    sheet: 'JURNAL_MENGAJAR',
    fields: ['jurnal_id', 'tanggal', 'guru_id', 'kelas_id', 'mapel_id', 'materi_pokok', 'kegiatan', 'refleksi']
  },
  planning: {
    eyebrow: 'PERENCANAAN', title: 'Perencanaan Pembelajaran', icon: '✎', allowAiImport: true,
    description: 'Kelola Program Tahunan, Program Semester, dan Modul Ajar / RPP.',
    tabs: [
      { id: 'PROGRAM_TAHUNAN', label: 'Program Tahunan', fields: ['prota_id', 'guru_id', 'mapel_id', 'kelas_id', 'tahun_ajaran_id', 'elemen', 'tujuan_pembelajaran', 'alokasi_waktu', { name: 'semester', options: ['Ganjil', 'Genap'] }, { name: 'status', options: ['active', 'draft'] }] },
      { id: 'PROGRAM_SEMESTER', label: 'Program Semester', fields: ['promes_id', 'prota_id', 'guru_id', 'mapel_id', 'kelas_id', 'semester_id', 'bulan', 'minggu_ke', 'materi'] },
      { id: 'MODUL_AJAR', label: 'Modul Ajar / RPP', fields: ['modul_id', 'guru_id', 'mapel_id', 'kelas_id', 'topik', 'tujuan', 'asesmen', { name: 'status', options: ['published', 'draft'] }] }
    ]
  },
  assessment: {
    eyebrow: 'PENILAIAN', title: 'Asesmen', icon: '◇',
    description: 'Kelola daftar asesmen formatif, sumatif, dan tugas.',
    sheet: 'ASESMEN',
    fields: ['asesmen_id', 'guru_id', 'mapel_id', 'kelas_id', 'judul', { name: 'jenis', options: ['Formatif', 'Sumatif', 'Tugas', 'Praktik'] }, 'tanggal', 'bobot']
  },
  grades: {
    eyebrow: 'PENILAIAN', title: 'Pengolahan Nilai', icon: '▥',
    description: 'Input dan rekap nilai peserta didik per asesmen.',
    sheet: 'NILAI',
    fields: ['nilai_id', 'asesmen_id', 'siswa_id', 'nama_siswa', 'kelas_id', { name: 'nilai', type: 'number' }, 'predikat', 'catatan']
  },
  materials: {
    eyebrow: 'SUMBER BELAJAR', title: 'Bank Materi', icon: '▣',
    description: 'Simpan tautan modul, presentasi, video, dan bahan ajar.',
    sheet: 'BANK_MATERI',
    fields: ['materi_id', 'guru_id', 'mapel_id', 'judul', { name: 'jenis', options: ['PDF / Dokumen', 'Slide Presentasi', 'Video', 'Tautan Web'] }, 'url_materi', 'keterangan']
  },
  portfolio: {
    eyebrow: 'PENGEMBANGAN DIRI', title: 'Portofolio Guru', icon: '▤',
    description: 'Dokumentasikan sertifikat, pelatihan, karya, dan prestasi guru.',
    sheet: 'PORTOFOLIO_GURU',
    fields: ['portofolio_id', 'guru_id', 'judul_kegiatan', { name: 'kategori', options: ['Pelatihan / Diklat', 'Sertifikat', 'Karya Tulis / Inovasi', 'Prestasi'] }, 'tanggal', 'penyelenggara', 'url_bukti']
  },
  reports: {
    eyebrow: 'PELAPORAN', title: 'Pusat Laporan', icon: '▧', allowPrint: true,
    description: 'Kelola dan cetak laporan administrasi pembelajaran (PDF).',
    sheet: 'LAPORAN',
    fields: ['laporan_id', 'guru_id', 'judul_laporan', { name: 'jenis', options: ['Laporan Bulanan', 'Rekap Presensi', 'Rekap Nilai', 'Laporan Semester'] }, 'tanggal', 'ringkasan']
  }
};

const pageNames = {
  dashboard: 'Dashboard', academic: 'Identitas Akademik',
  planning: 'Perencanaan Pembelajaran', schedule: 'Jadwal Mengajar',
  attendance: 'Presensi', journal: 'Jurnal Mengajar',
  assessment: 'Asesmen', grades: 'Pengolahan Nilai',
  materials: 'Bank Materi', portfolio: 'Portofolio Guru',
  reports: 'Pusat Laporan', documents: 'Document Center', settings: 'Pengaturan Sistem',
  about: 'Tentang Aplikasi'
};

const dashboardMarkup = () => `
  <div class="welcome-banner">
    <div><span class="eyebrow">INTEGRATED TEACHER PLATFORM</span><h1>Kelola pembelajaran.<br><em>Fokus pada murid.</em></h1>
    <p>Satu ruang kerja untuk merencanakan, melaksanakan, menilai, dan melaporkan pembelajaran.</p></div>
    <div class="banner-symbol" aria-hidden="true">TW</div>
  </div>
  <div class="section-heading"><div><span class="eyebrow">RINGKASAN</span><h2>Aktivitas akademik</h2></div><span class="period-pill">Tahun Pelajaran 2026/2027</span></div>
  <div class="stats-grid">
    <article class="stat-card"><span class="stat-icon blue">▦</span><div><small>Jadwal hari ini</small><strong>—</strong><p>Belum dikonfigurasi</p></div></article>
    <article class="stat-card"><span class="stat-icon cyan">▣</span><div><small>Kelas yang diampu</small><strong>—</strong><p>Tambahkan data kelas</p></div></article>
    <article class="stat-card"><span class="stat-icon violet">◇</span><div><small>Asesmen aktif</small><strong>—</strong><p>Belum ada asesmen</p></div></article>
    <article class="stat-card"><span class="stat-icon amber">▥</span><div><small>Administrasi</small><strong>0%</strong><p>Progres akan dihitung otomatis</p></div></article>
  </div>
  <div class="dashboard-grid">
    <section class="panel quick-panel"><div class="panel-heading"><div><span class="eyebrow">AKSES CEPAT</span><h2>Mulai pekerjaan</h2></div></div>
      <div class="quick-grid">
        <a href="#planning" class="quick-item"><span>✎</span><b>RPP / Modul Ajar</b></a><a href="#attendance" class="quick-item"><span>✓</span><b>Presensi Kelas</b></a>
        <a href="#journal" class="quick-item"><span>▧</span><b>Jurnal Mengajar</b></a><a href="#assessment" class="quick-item"><span>◇</span><b>Buat Asesmen</b></a>
        <a href="#grades" class="quick-item"><span>▥</span><b>Input Nilai</b></a><a href="#reports" class="quick-item"><span>⇩</span><b>Buat Laporan</b></a>
      </div>
    </section>
    <section class="panel"><div class="panel-heading"><div><span class="eyebrow">PENGINGAT</span><h2>Yang perlu disiapkan</h2></div></div>
      <ul class="reminder-list"><li><span class="reminder-dot"></span><div><b>Identitas akademik</b><small>Lengkapi profil sekolah dan guru.</small></div></li><li><span class="reminder-dot"></span><div><b>Data rombongan belajar</b><small>Siapkan kelas dan daftar peserta didik.</small></div></li><li><span class="reminder-dot"></span><div><b>Konfigurasi backend</b><small>Hubungkan Google Apps Script setelah fondasi UI.</small></div></li></ul>
    </section>
    <section class="panel"><div class="panel-heading"><div><span class="eyebrow">AGENDA</span><h2>Jadwal mengajar</h2></div><a href="#schedule" class="text-link">Buka jadwal →</a></div><div class="empty-state"><span>▦</span><b>Jadwal belum tersedia</b><p>Jadwal akan tampil setelah data akademik diisi.</p></div></section>
    <section class="panel"><div class="panel-heading"><div><span class="eyebrow">STATUS SISTEM</span><h2>Kesiapan aplikasi</h2></div></div><div class="system-status"><span class="status-dot"></span><div><b>Frontend aktif</b><small>Antarmuka aplikasi tersedia.</small></div></div><div class="system-status muted"><span class="status-dot gray"></span><div><b>Backend belum terhubung</b><small>Google Apps Script akan dikonfigurasi berikutnya.</small></div></div></section>
  </div>
  <footer class="footer">TEACHER WORKSPACE • Integrated Teacher &amp; Student Platform</footer>`;

export function initRouter() {
  const title = document.querySelector('#page-title');
  const content = document.querySelector('#app-content');
  const render = () => {
    const page = location.hash.replace('#', '') || 'dashboard';
    const valid = Object.hasOwn(pageNames, page) ? page : 'dashboard';
    title.textContent = pageNames[valid];
    document.querySelectorAll('.nav-link').forEach(link => link.classList.toggle('active', link.dataset.page === valid));
    if (valid === 'dashboard') content.innerHTML = dashboardMarkup();
    else if (valid === 'settings') renderSettingsPage(content);
    else if (valid === 'about') renderAboutPage(content);
    else if (valid === 'documents') renderDocumentCenter(content);
    else if (valid === 'academic') renderAcademicPage(content);
    else if (valid === 'schedule') renderSchedulePage(content);
    else if (MODULE_CONFIGS[valid]) renderCrudModule(content, MODULE_CONFIGS[valid]);
    else content.innerHTML = `<section class="page-placeholder panel"><span class="eyebrow">MODUL TEACHER WORKSPACE</span><h1>${pageNames[valid]}</h1><p>Kerangka modul sudah disiapkan. Form, tabel, alur data, dan integrasi backend akan dibangun pada tahap implementasi modul.</p><a class="text-link" href="#dashboard">← Kembali ke Dashboard</a></section>`;
  };
  window.addEventListener('hashchange', render);
  render();
}
