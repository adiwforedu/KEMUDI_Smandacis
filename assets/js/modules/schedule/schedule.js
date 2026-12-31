import { apiRequest } from '../../services/api.js';

const SHEET = 'JADWAL_GURU';
const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

const esc = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function renderSchedulePage(container) {
  let rows = [];
  let refs = { GURU: [], MAPEL: [], KELAS: [], SEMESTER: [] };

  container.innerHTML = `
    <div class="settings-intro">
      <div><span class="eyebrow">MODUL AKADEMIK</span><h1>Jadwal Mengajar</h1><p>Kelola jadwal mengajar guru per mata pelajaran, kelas, dan hari yang terhubung ke database.</p></div>
      <span class="settings-state" id="schedule-status-badge">MEMUAT...</span>
    </div>

    <section class="settings-card" style="margin-bottom:16px">
      <div class="settings-card-head"><span class="settings-icon">📸</span><div><h2>Import Massal / Dari Screenshot Jadwal</h2><p>Pilih screenshot jadwal untuk preview, lalu tempel hasil ekstraksi JSON/CSV untuk langsung masuk ke database sekaligus.</p></div></div>
      <div class="settings-grid">
        <label class="setting-field"><span>Upload Screenshot Jadwal</span>
          <input type="file" accept="image/*" id="schedule-img-input">
          <div id="schedule-img-preview" style="margin-top:8px"></div>
          <button type="button" id="schedule-ai-btn" class="btn secondary" style="margin-top:8px">🤖 Baca Screenshot Otomatis (AI)</button>
        </label>
        <label class="setting-field"><span>Data Jadwal Massal (JSON Array — terisi otomatis oleh AI atau paste manual)</span>
          <textarea id="schedule-bulk-json" rows="4" placeholder='[{"hari":"Senin","jam_mulai":"07:40","jam_selesai":"09:40","kelas_id":"X.E3","mapel_id":"PJOK"}]'></textarea>
        </label>
      </div>
      <div class="settings-actions" style="justify-content:flex-start;align-items:center">
        <button type="button" id="schedule-bulk-btn" class="btn primary">Import Semua ke Database</button>
        <span id="schedule-bulk-status" class="settings-feedback"></span>
      </div>
    </section>

    <section class="settings-card" style="margin-bottom:16px">
      <div class="settings-card-head"><span class="settings-icon">▦</span><div><h2 id="schedule-form-title">Tambah Jadwal Mengajar</h2><p>Pilih dari dropdown (otomatis dari Identitas Akademik) atau pilih <b>Lainnya</b> untuk ketik manual.</p></div></div>
      <form id="schedule-form" class="settings-grid"></form>
      <div class="settings-actions" style="justify-content:flex-start;align-items:center">
        <button type="submit" form="schedule-form" class="btn primary">Simpan Jadwal</button>
        <span id="schedule-feedback" class="settings-feedback"></span>
      </div>
    </section>

    <section class="settings-card">
      <div class="settings-card-head"><span class="settings-icon">▤</span><div><h2>Daftar Jadwal Mengajar</h2><p>Data tersimpan di sheet <code>JADWAL_GURU</code>.</p></div></div>
      <div class="table-wrap" id="schedule-table-wrap"><p style="color:var(--muted)">Memuat data...</p></div>
    </section>`;

  const formEl = container.querySelector('#schedule-form');
  const tableWrap = container.querySelector('#schedule-table-wrap');
  const badge = container.querySelector('#schedule-status-badge');
  const feedback = container.querySelector('#schedule-feedback');
  const bulkBtn = container.querySelector('#schedule-bulk-btn');
  const bulkJson = container.querySelector('#schedule-bulk-json');
  const bulkStatus = container.querySelector('#schedule-bulk-status');
  const imgInput = container.querySelector('#schedule-img-input');
  const imgPreview = container.querySelector('#schedule-img-preview');
  const aiBtn = container.querySelector('#schedule-ai-btn');
  let currentImgBase64 = '';
  let currentImgMime = 'image/jpeg';

  if (imgInput && imgPreview) {
    imgInput.addEventListener('change', e => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      currentImgMime = f.type || 'image/jpeg';
      const r = new FileReader();
      r.onload = () => {
        currentImgBase64 = String(r.result || '').replace(/^data:[^;]+;base64,/, '');
        imgPreview.innerHTML = `<img src="${r.result}" alt="Preview" style="max-width:100%;max-height:160px;border-radius:8px;border:1px solid var(--line)">`;
      };
      r.readAsDataURL(f);
    });
  }

  if (aiBtn) {
    aiBtn.addEventListener('click', async () => {
      if (!currentImgBase64) { bulkStatus.textContent = 'Pilih screenshot jadwal terlebih dahulu.'; return; }
      bulkStatus.textContent = 'AI sedang membaca screenshot jadwal...';
      try {
        const res = await apiRequest('ai.parseSchedule', { base64Data: currentImgBase64, mimeType: currentImgMime });
        if (!res || !res.success) {
          bulkStatus.textContent = (res && res.message) || 'Gagal membaca screenshot.';
          return;
        }
        bulkJson.value = res.jsonText || '';
        bulkStatus.textContent = 'Berhasil dibaca AI! Silakan cek lalu klik Import Semua ke Database.';
      } catch (err) {
        bulkStatus.textContent = 'Gagal membaca screenshot: ' + err.message;
      }
    });
  }

  function buildRefSelect(name, list, idKey, labelKey) {
    const opts = list.map(item => {
      const id = String(item[idKey] || '');
      const lbl = String(item[labelKey] || id);
      return `<option value="${esc(id)}">${esc(lbl)} (${esc(id)})</option>`;
    }).join('');
    return `
      <label class="setting-field"><span>${name}</span>
        <select data-select-for="${name}">
          ${opts}
          <option value="__other__">Lainnya (ketik manual)...</option>
        </select>
        <input type="text" name="${name}" value="${esc(list[0] ? list[0][idKey] : '')}" placeholder="Ketik ${name} manual..." style="display:${list.length ? 'none' : 'block'};margin-top:6px">
      </label>`;
  }

  function renderForm() {
    formEl.innerHTML = `
      <label class="setting-field"><span>jadwal_id (opsional, otomatis jika kosong)</span><input type="text" name="jadwal_id" placeholder="Otomatis jika kosong"></label>
      ${buildRefSelect('guru_id', refs.GURU, 'guru_id', 'nama_guru')}
      ${buildRefSelect('mapel_id', refs.MAPEL, 'mapel_id', 'nama_mapel')}
      ${buildRefSelect('kelas_id', refs.KELAS, 'kelas_id', 'nama_kelas')}
      ${buildRefSelect('semester_id', refs.SEMESTER, 'semester_id', 'nama_semester')}
      <label class="setting-field"><span>hari</span><select name="hari">${DAYS.map(d => `<option value="${d}">${d}</option>`).join('')}</select></label>
      <label class="setting-field"><span>jam_mulai</span><input type="time" name="jam_mulai"></label>
      <label class="setting-field"><span>jam_selesai</span><input type="time" name="jam_selesai"></label>
      <label class="setting-field"><span>ruang</span><input type="text" name="ruang" placeholder="Contoh: Lapangan / R.10"></label>
    `;

    formEl.querySelectorAll('select[data-select-for]').forEach(sel => {
      const inp = formEl.querySelector(`input[name="${sel.dataset.selectFor}"]`);
      sel.addEventListener('change', () => {
        if (sel.value === '__other__') { inp.style.display = 'block'; inp.value = ''; inp.focus(); }
        else { inp.style.display = 'none'; inp.value = sel.value; }
      });
    });
  }

  function renderTable() {
    if (!rows.length) {
      tableWrap.innerHTML = '<p style="color:var(--muted)">Belum ada jadwal mengajar pada sheet ini.</p>';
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
        container.querySelector('#schedule-form-title').textContent = 'Edit Jadwal Mengajar';
        Object.keys(row).forEach(f => {
          const inp = formEl.querySelector(`input[name="${f}"]`);
          const sel = formEl.querySelector(`select[data-select-for="${f}"]`);
          const directSel = formEl.querySelector(`select[name="${f}"]`);
          const val = String(row[f] ?? '');
          if (sel && inp) {
            const hasOpt = Array.from(sel.options).some(o => o.value === val && o.value !== '__other__');
            if (hasOpt) { sel.value = val; inp.style.display = 'none'; inp.value = val; }
            else { sel.value = '__other__'; inp.style.display = 'block'; inp.value = val; }
          } else if (directSel) { directSel.value = val; }
          else if (inp) { inp.value = val; }
        });
        formEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });

    tableWrap.querySelectorAll('[data-del]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.del;
        if (!confirm(`Hapus jadwal ${id}?`)) return;
        feedback.textContent = 'Menghapus...';
        try {
          const res = await apiRequest('academic.delete', { sheet: SHEET, id });
          feedback.textContent = res.message || 'Dihapus.';
          await loadAll();
        } catch (err) { feedback.textContent = err.message; }
      });
    });
  }

  async function loadAll() {
    badge.textContent = 'MEMUAT...';
    try {
      const [sched, guru, mapel, kelas, sem] = await Promise.all([
        apiRequest('academic.list', { sheet: SHEET }),
        apiRequest('academic.list', { sheet: 'GURU' }),
        apiRequest('academic.list', { sheet: 'MAPEL' }),
        apiRequest('academic.list', { sheet: 'KELAS' }),
        apiRequest('academic.list', { sheet: 'SEMESTER' })
      ]);
      rows = Array.isArray(sched.data) ? sched.data : [];
      refs = {
        GURU: Array.isArray(guru.data) ? guru.data : [],
        MAPEL: Array.isArray(mapel.data) ? mapel.data : [],
        KELAS: Array.isArray(kelas.data) ? kelas.data : [],
        SEMESTER: Array.isArray(sem.data) ? sem.data : []
      };
      badge.textContent = 'TERHUBUNG';
    } catch {
      badge.textContent = 'OFFLINE / BELUM DEPLOY';
    }
    renderForm();
    renderTable();
  }

  formEl.addEventListener('submit', async e => {
    e.preventDefault();
    const record = {};
    new FormData(formEl).forEach((v, k) => { record[k] = String(v).trim(); });
    feedback.textContent = 'Menyimpan...';
    try {
      const res = await apiRequest('academic.save', { sheet: SHEET, record });
      feedback.textContent = res.message || 'Tersimpan.';
      formEl.reset();
      container.querySelector('#schedule-form-title').textContent = 'Tambah Jadwal Mengajar';
      await loadAll();
    } catch (err) { feedback.textContent = err.message; }
  });

  if (bulkBtn) {
    bulkBtn.addEventListener('click', async () => {
      let list = [];
      try { list = JSON.parse(bulkJson.value.trim()); } catch { bulkStatus.textContent = 'Format JSON tidak valid.'; return; }
      if (!Array.isArray(list) || !list.length) { bulkStatus.textContent = 'JSON harus berupa array jadwal.'; return; }
      bulkStatus.textContent = `Mengimpor 0/${list.length}...`;
      let ok = 0;
      for (const item of list) {
        try {
          await apiRequest('academic.save', { sheet: SHEET, record: item });
          ok++;
          bulkStatus.textContent = `Mengimpor ${ok}/${list.length}...`;
        } catch {}
      }
      bulkStatus.textContent = `Selesai! ${ok}/${list.length} jadwal tersimpan.`;
      await loadAll();
    });
  }

  loadAll();
}
