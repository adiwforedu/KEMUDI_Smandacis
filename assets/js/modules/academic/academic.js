import { apiRequest } from '../../services/api.js';

const PRESETS = {
  nama_tahun: ['2025/2026', '2026/2027', '2027/2028', '2028/2029'],
  nama_semester: ['Ganjil', 'Genap'],
  status: ['active', 'inactive'],
  tingkat: ['X', 'XI', 'XII'],
  kelompok: ['Umum', 'Peminatan / Pilihan', 'Muatan Lokal']
};

const TABS = [
  { id: 'TAHUN_AJARAN', label: 'Tahun Ajaran', fields: ['tahun_ajaran_id', 'nama_tahun', 'status'] },
  { id: 'SEMESTER', label: 'Semester', fields: ['semester_id', 'tahun_ajaran_id', 'nama_semester', 'status'] },
  { id: 'GURU', label: 'Data Guru', fields: ['guru_id', 'nama_guru', 'nip', 'email', 'status'] },
  { id: 'KELAS', label: 'Kelas / Rombel', fields: ['kelas_id', 'nama_kelas', 'tingkat', 'tahun_ajaran_id', 'wali_guru_id', 'status'] },
  { id: 'MAPEL', label: 'Mata Pelajaran', fields: ['mapel_id', 'kode_mapel', 'nama_mapel', 'kelompok'] }
];

const esc = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function renderAcademicPage(container) {
  let activeTab = TABS[0];
  let rows = [];

  container.innerHTML = `
    <div class="settings-intro">
      <div><span class="eyebrow">MODUL AKADEMIK</span><h1>Identitas Akademik</h1><p>Kelola tahun ajaran, semester, data guru, kelas, dan mata pelajaran yang terhubung ke database.</p></div>
      <span class="settings-state" id="academic-status-badge">MEMUAT...</span>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px" id="academic-tabs">
      ${TABS.map(t => `<button type="button" class="btn ${t.id === activeTab.id ? 'primary' : 'secondary'}" data-tab="${t.id}">${t.label}</button>`).join('')}
    </div>
    <section class="settings-card" style="margin-bottom:16px">
      <div class="settings-card-head"><span class="settings-icon">＋</span><div><h2 id="academic-form-title">Tambah ${activeTab.label}</h2><p>Isi data lalu simpan ke Google Spreadsheet.</p></div></div>
      <form id="academic-form" class="settings-grid"></form>
      <div class="settings-actions" style="justify-content:flex-start;align-items:center">
        <button type="submit" form="academic-form" class="btn primary">Simpan Data</button>
        <span id="academic-feedback" class="settings-feedback"></span>
      </div>
    </section>
    <section class="settings-card">
      <div class="settings-card-head"><span class="settings-icon">▤</span><div><h2 id="academic-table-title">Daftar ${activeTab.label}</h2><p>Data tersimpan di sheet <code id="academic-sheet-name">${activeTab.id}</code>.</p></div></div>
      <div class="table-wrap" id="academic-table-wrap"><p style="color:var(--muted)">Memuat data...</p></div>
    </section>`;

  const formEl = container.querySelector('#academic-form');
  const tableWrap = container.querySelector('#academic-table-wrap');
  const badge = container.querySelector('#academic-status-badge');
  const feedback = container.querySelector('#academic-feedback');

  function renderForm() {
    container.querySelector('#academic-form-title').textContent = `Tambah ${activeTab.label}`;
    container.querySelector('#academic-table-title').textContent = `Daftar ${activeTab.label}`;
    container.querySelector('#academic-sheet-name').textContent = activeTab.id;
    formEl.innerHTML = activeTab.fields.map((f, idx) => {
      const opts = PRESETS[f];
      if (opts) {
        return `
          <label class="setting-field"><span>${f}</span>
            <select data-select-for="${f}">
              ${opts.map(o => `<option value="${esc(o)}">${esc(o)}</option>`).join('')}
              <option value="__other__">Lainnya (ketik manual)...</option>
            </select>
            <input type="text" name="${f}" value="${esc(opts[0])}" placeholder="Ketik ${f} manual..." style="display:none;margin-top:6px">
          </label>`;
      }
      return `
        <label class="setting-field"><span>${f}${idx === 0 ? ' (opsional, otomatis jika kosong)' : ''}</span>
          <input type="text" name="${f}" placeholder="Masukkan ${f}">
        </label>`;
    }).join('');

    formEl.querySelectorAll('select[data-select-for]').forEach(sel => {
      const inp = formEl.querySelector(`input[name="${sel.dataset.selectFor}"]`);
      sel.addEventListener('change', () => {
        if (sel.value === '__other__') {
          inp.style.display = 'block';
          inp.value = '';
          inp.focus();
        } else {
          inp.style.display = 'none';
          inp.value = sel.value;
        }
      });
    });
  }

  function renderTable() {
    if (!rows.length) {
      tableWrap.innerHTML = '<p style="color:var(--muted)">Belum ada data pada sheet ini.</p>';
      return;
    }
    const cols = Object.keys(rows[0]);
    tableWrap.innerHTML = `
      <table class="settings-table">
        <thead><tr>${cols.map(c => `<th>${esc(c)}</th>`).join('')}<th>Aksi</th></tr></thead>
        <tbody>${rows.map((r, idx) => `<tr>${cols.map(c => `<td>${esc(r[c])}</td>`).join('')}<td style="display:flex;gap:6px"><button type="button" class="btn secondary small" data-edit="${idx}">Edit</button><button type="button" class="btn danger small" data-del="${esc(r[cols[0]])}">Hapus</button></td></tr>`).join('')}</tbody>
      </table>`;
    tableWrap.querySelectorAll('[data-edit]').forEach(btn => {
      btn.addEventListener('click', () => {
        const row = rows[Number(btn.dataset.edit)];
        if (!row) return;
        container.querySelector('#academic-form-title').textContent = `Edit ${activeTab.label}`;
        activeTab.fields.forEach(f => {
          const inp = formEl.querySelector(`input[name="${f}"]`);
          const sel = formEl.querySelector(`select[data-select-for="${f}"]`);
          const val = String(row[f] ?? '');
          if (sel && inp) {
            const hasOpt = Array.from(sel.options).some(o => o.value === val && o.value !== '__other__');
            if (hasOpt) {
              sel.value = val;
              inp.style.display = 'none';
              inp.value = val;
            } else {
              sel.value = '__other__';
              inp.style.display = 'block';
              inp.value = val;
            }
          } else if (inp) {
            inp.value = val;
          }
        });
        formEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
    tableWrap.querySelectorAll('[data-del]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.del;
        if (!confirm(`Hapus data ${id}?`)) return;
        feedback.textContent = 'Menghapus...';
        try {
          const res = await apiRequest('academic.delete', { sheet: activeTab.id, id });
          feedback.textContent = res.message || 'Dihapus.';
          await loadData();
        } catch (err) {
          feedback.textContent = err.message;
        }
      });
    });
  }

  async function loadData() {
    badge.textContent = 'MEMUAT...';
    try {
      const res = await apiRequest('academic.list', { sheet: activeTab.id });
      rows = Array.isArray(res.data) ? res.data : [];
      badge.textContent = 'TERHUBUNG';
    } catch {
      rows = [];
      badge.textContent = 'OFFLINE / BELUM DEPLOY';
    }
    renderTable();
  }

  container.querySelectorAll('#academic-tabs button').forEach(btn => {
    btn.addEventListener('click', () => {
      activeTab = TABS.find(t => t.id === btn.dataset.tab) || TABS[0];
      container.querySelectorAll('#academic-tabs button').forEach(b => {
        b.className = `btn ${b.dataset.tab === activeTab.id ? 'primary' : 'secondary'}`;
      });
      feedback.textContent = '';
      renderForm();
      loadData();
    });
  });

  formEl.addEventListener('submit', async e => {
    e.preventDefault();
    const record = {};
    new FormData(formEl).forEach((v, k) => { record[k] = String(v).trim(); });
    feedback.textContent = 'Menyimpan...';
    try {
      const res = await apiRequest('academic.save', { sheet: activeTab.id, record });
      feedback.textContent = res.message || 'Tersimpan.';
      formEl.reset();
      await loadData();
    } catch (err) {
      feedback.textContent = err.message;
    }
  });

  renderForm();
  loadData();
}
