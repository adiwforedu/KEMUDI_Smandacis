import { apiRequest } from '../../services/api.js';

const defaultConfig = {
  brand: { appName: 'Teacher Workspace', subName: 'WORKSPACE', tagline: 'Mengajar • Mengelola • Menginspirasi', schoolName: 'Nama Sekolah', logoUrl: '', footer: 'Integrated Teacher & Student Platform' },
  about: { title: 'Tentang Teacher Workspace', developer: 'Tim Pengembang Teacher Workspace', description: 'Platform digital terintegrasi untuk membantu guru merencanakan, melaksanakan, menilai, dan melaporkan pembelajaran.' },
  home: { title: 'Kelola pembelajaran. Fokus pada murid.', subtitle: 'Satu ruang kerja untuk merencanakan, melaksanakan, menilai, dan melaporkan pembelajaran.', bannerUrl: '' },
  popup: { enabled: true, title: 'Selamat datang di Teacher Workspace', message: 'Satu platform untuk mendukung pembelajaran yang bermakna.' },
  menus: [
    { label: 'Dashboard', route: 'dashboard', role: 'Semua pengguna', visible: true },
    { label: 'Identitas Akademik', route: 'academic', role: 'Guru, Admin', visible: true },
    { label: 'Perencanaan Pembelajaran', route: 'planning', role: 'Guru', visible: true },
    { label: 'Jadwal Mengajar', route: 'schedule', role: 'Guru, Murid', visible: true },
    { label: 'Presensi', route: 'attendance', role: 'Guru, Murid', visible: true },
    { label: 'Jurnal Mengajar', route: 'journal', role: 'Guru', visible: true },
    { label: 'Asesmen', route: 'assessment', role: 'Guru, Murid', visible: true },
    { label: 'Pengolahan Nilai', route: 'grades', role: 'Guru', visible: true },
    { label: 'Bank Materi', route: 'materials', role: 'Guru, Murid', visible: true },
    { label: 'Portofolio Guru', route: 'portfolio', role: 'Guru', visible: true },
    { label: 'Pusat Laporan', route: 'reports', role: 'Guru, Admin', visible: true },
    { label: 'Pengaturan Sistem', route: 'settings', role: 'Admin', visible: true },
    { label: 'Tentang Aplikasi', route: 'about', role: 'Publik', visible: true }
  ]
};

const loadConfig = () => {
  try { return { ...defaultConfig, ...JSON.parse(localStorage.getItem('tw:settings-draft') || '{}') }; }
  catch { return structuredClone(defaultConfig); }
};
let config = loadConfig();

const field = (label, key, value, type = 'text', wide = false) => `
  <label class="setting-field ${wide ? 'wide' : ''}"><span>${label}</span>
  ${type === 'textarea' ? `<textarea data-key="${key}" rows="3">${escapeHtml(value ?? '')}</textarea>` :
  `<input data-key="${key}" type="${type}" value="${escapeAttr(value ?? '')}">`}</label>`;
const escapeHtml = value => String(value).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const escapeAttr = escapeHtml;

function collectFields() {
  document.querySelectorAll('#settings-form [data-key]').forEach(el => {
    const [group, prop] = el.dataset.key.split('.');
    if (group && prop) config[group][prop] = el.type === 'checkbox' ? el.checked : el.value;
  });
}
function renderMenuRows() {
  const body = document.querySelector('#menu-rows');
  if (!body) return;
  body.innerHTML = config.menus.map((item, i) => `<tr>
    <td>${i + 1}</td>
    <td><input aria-label="Nama menu" data-menu="${i}" data-prop="label" value="${escapeAttr(item.label)}"></td>
    <td><input aria-label="Target menu" data-menu="${i}" data-prop="route" value="${escapeAttr(item.route)}"></td>
    <td><input aria-label="Hak akses menu" data-menu="${i}" data-prop="role" value="${escapeAttr(item.role)}"></td>
    <td><select aria-label="Visibilitas menu" data-menu="${i}" data-prop="visible"><option value="true" ${item.visible?'selected':''}>Ditampilkan</option><option value="false" ${!item.visible?'selected':''}>Disembunyikan</option></select></td>
    <td><button type="button" class="btn danger small" data-delete-menu="${i}">Hapus</button></td>
  </tr>`).join('');
}
function syncMenuInputs() {
  document.querySelectorAll('[data-menu]').forEach(el => {
    const i = Number(el.dataset.menu), prop = el.dataset.prop;
    config.menus[i][prop] = prop === 'visible' ? el.value === 'true' : el.value;
  });
}
export function renderSettingsPage(container) {
  config = loadConfig();
  container.innerHTML = `
  <div class="settings-intro"><div><span class="eyebrow">ADMINISTRASI PLATFORM</span><h1>Pengaturan Sistem</h1><p>Kelola identitas, konten publik, navigasi, dan konfigurasi tampilan TEACHER WORKSPACE.</p></div><span class="settings-state" id="settings-mode-badge">TERHUBUNG KE DATABASE</span></div>
  <div class="settings-notice"><b>Status:</b> Perubahan di halaman ini disimpan secara terpusat ke <b>Google Spreadsheet</b> (sheet <code>SYSTEM_SETTINGS</code>) dan disinkronkan ke browser.</div>
  <form id="settings-form">
    <section class="settings-card"><div class="settings-card-head"><span class="settings-icon">✦</span><div><h2>Identitas, Branding, Header &amp; Footer</h2><p>Atur identitas utama yang digunakan di seluruh portal.</p></div></div>
      <div class="settings-grid">${field('Nama aplikasi','brand.appName',config.brand.appName)}${field('Subjudul brand (di bawah nama)','brand.subName',config.brand.subName || 'WORKSPACE')}${field('Tagline aplikasi','brand.tagline',config.brand.tagline)}${field('Nama sekolah / organisasi','brand.schoolName',config.brand.schoolName)}
        <label class="field"><span>Logo / Ikon Brand (URL atau Upload Galeri)</span>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
            <span id="brandLogoPreviewWrap" style="width:42px;height:42px;border-radius:10px;border:1px solid var(--border);display:inline-flex;align-items:center;justify-content:center;overflow:hidden;background:#f8fafc;flex-shrink:0"></span>
            <input type="text" data-key="brand.logoUrl" id="brandLogoUrlInput" value="${escapeAttr(config.brand.logoUrl)}" placeholder="https://... atau upload dari galeri" style="flex:1;min-width:140px">
            <label class="btn btn-secondary" style="cursor:pointer;margin:0;white-space:nowrap">
              📤 Upload Logo
              <input type="file" accept="image/*" id="brandLogoUploadInput" style="display:none">
            </label>
          </div>
          <small id="brandLogoUploadStatus" style="color:var(--muted);display:block;margin-top:4px"></small>
        </label>
      ${field('Teks footer','brand.footer',config.brand.footer)}</div>
    </section>
    <section class="settings-card"><div class="settings-card-head"><span class="settings-icon">ⓘ</span><div><h2>Konten Tentang Aplikasi</h2><p>Informasi yang dapat dibaca pengunjung publik.</p></div></div>
      <div class="settings-grid">${field('Judul halaman','about.title',config.about.title)}${field('Identitas / profil pengembang','about.developer',config.about.developer)}${field('Deskripsi aplikasi','about.description',config.about.description,'textarea',true)}</div>
    </section>
    <section class="settings-card"><div class="settings-card-head"><span class="settings-icon">▣</span><div><h2>Hero Banner Beranda</h2><p>Atur pesan utama yang tampil di dashboard.</p></div></div>
      <div class="settings-grid">${field('Judul banner','home.title',config.home.title,'textarea',true)}${field('Deskripsi banner','home.subtitle',config.home.subtitle,'textarea',true)}${field('URL gambar banner (HTTPS)','home.bannerUrl',config.home.bannerUrl)}</div>
    </section>
    <section class="settings-card"><div class="settings-card-head"><span class="settings-icon">☷</span><div><h2>Kelola Menu Navigasi</h2><p>Tambah, ubah nama, atur target, hak akses, dan visibilitas menu.</p></div><button type="button" class="btn secondary" id="add-menu">＋ Tambah Menu</button></div>
      <div class="table-wrap"><table class="settings-table"><thead><tr><th>No.</th><th>Nama Menu</th><th>Target / Route</th><th>Grup Akses</th><th>Visibilitas</th><th>Aksi</th></tr></thead><tbody id="menu-rows"></tbody></table></div>
    </section>
    <section class="settings-card"><div class="settings-card-head"><span class="settings-icon">✧</span><div><h2>Popup Selamat Datang &amp; Informasi</h2><p>Konfigurasikan pesan sambutan dan informasi awal.</p></div></div>
      <div class="settings-grid">${field('Judul popup','popup.title',config.popup.title)}${field('Isi pesan','popup.message',config.popup.message,'textarea',true)}
      <label class="setting-field"><span>Status popup</span><select data-key="popup.enabled"><option value="true" ${config.popup.enabled?'selected':''}>Aktif</option><option value="false" ${!config.popup.enabled?'selected':''}>Nonaktif</option></select></label></div>
    </section>
    <div class="settings-actions"><button type="button" class="btn secondary" id="preview-settings">Lihat Ringkasan</button><button type="button" class="btn secondary" id="reset-settings">Kembalikan Draf</button><button type="submit" class="btn primary">Simpan Draf</button></div>
    <p class="settings-feedback" id="settings-feedback" role="status"></p>
  </form>`;
  renderMenuRows();

  container.querySelector('#settings-form').addEventListener('input', collectFields);
  container.querySelector('#settings-form').addEventListener('change', collectFields);
  container.querySelector('#menu-rows').addEventListener('input', syncMenuInputs);
  container.querySelector('#menu-rows').addEventListener('change', syncMenuInputs);
  container.querySelector('#add-menu').addEventListener('click', () => {
    syncMenuInputs();
    config.menus.push({ label: 'Menu Baru', route: 'new-module', role: 'Admin', visible: true });
    renderMenuRows();
  });
  container.querySelector('#menu-rows').addEventListener('click', e => {
    const btn = e.target.closest('[data-delete-menu]');
    if (!btn) return;
    syncMenuInputs();
    config.menus.splice(Number(btn.dataset.deleteMenu), 1);
    renderMenuRows();
  });
  container.querySelector('#settings-form').addEventListener('submit', async e => {
    e.preventDefault(); collectFields(); syncMenuInputs();
    localStorage.setItem('tw:settings-draft', JSON.stringify(config));
    const fb = container.querySelector('#settings-feedback');
    fb.textContent = 'Menyimpan ke database pusat...';
    try {
      const res = await apiRequest('academic.save', {
        sheet: 'SYSTEM_SETTINGS',
        record: { setting_id: 'MAIN_CONFIG', config_json: JSON.stringify(config), updated_at: new Date().toISOString() }
      });
      fb.textContent = (res && res.success) ? 'Pengaturan berhasil disimpan ke Google Spreadsheet & browser.' : ((res && res.message) || 'Tersimpan di browser.');
    } catch {
      fb.textContent = 'Tersimpan di browser (gagal sinkron ke database pusat).';
    }
  });
  container.querySelector('#reset-settings').addEventListener('click', () => {
    localStorage.removeItem('tw:settings-draft');
    renderSettingsPage(container);
  });
  container.querySelector('#preview-settings').addEventListener('click', () => {
    collectFields(); syncMenuInputs();
    alert(`Ringkasan konfigurasi\nNama aplikasi: ${config.brand.appName}\nJumlah menu: ${config.menus.length}\nJudul Tentang: ${config.about.title}`);
  });

  const logoInput = container.querySelector('#brandLogoUrlInput');
  const logoPreview = container.querySelector('#brandLogoPreviewWrap');
  const logoUpload = container.querySelector('#brandLogoUploadInput');
  const logoStatus = container.querySelector('#brandLogoUploadStatus');
  const updateLogoPreview = (val) => {
    const src = String(val || '').trim();
    logoPreview.innerHTML = src ? `<img src="${escapeAttr(src)}" alt="Logo" style="width:100%;height:100%;object-fit:cover">` : '<span style="font-size:18px">🏫</span>';
  };
  if (logoInput && logoPreview) {
    updateLogoPreview(logoInput.value);
    logoInput.addEventListener('input', () => updateLogoPreview(logoInput.value));
  }
  if (logoUpload && logoInput) {
    logoUpload.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) {
        if (logoStatus) logoStatus.textContent = 'Ukuran file maksimal 2 MB.';
        return;
      }
      const reader = new FileReader();
      reader.onload = async () => {
        const dataUrl = String(reader.result || '');
        logoInput.value = dataUrl;
        updateLogoPreview(dataUrl);
        collectFields();
        localStorage.setItem('tw:settings-draft', JSON.stringify(config));
        if (logoStatus) logoStatus.textContent = 'Mengunggah logo ke Google Drive...';
        try {
          const res = await apiRequest('media.upload', { fileName: file.name, mimeType: file.type || 'image/png', base64Data: dataUrl });
          if (res && res.success && res.url) {
            logoInput.value = res.url;
            updateLogoPreview(res.url);
            collectFields();
            localStorage.setItem('tw:settings-draft', JSON.stringify(config));
            if (logoStatus) logoStatus.textContent = 'Logo tersimpan di aplikasi & Google Drive.';
          } else {
            if (logoStatus) logoStatus.textContent = 'Tersimpan di browser (backend belum mengembalikan URL Drive).';
          }
        } catch {
          if (logoStatus) logoStatus.textContent = 'Tersimpan di draf browser (upload Drive gagal/offline).';
        }
      };
      reader.readAsDataURL(file);
    });
  }
}
