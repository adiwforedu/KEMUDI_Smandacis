import { apiRequest } from '../services/api.js';

const esc = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function renderCrudModule(container, config) {
  const tabs = config.tabs || [{ id: config.sheet, label: config.title, fields: config.fields }];
  let activeTab = tabs[0];
  let rows = [];

  container.innerHTML = `
    <div class="settings-intro">
      <div><span class="eyebrow">${esc(config.eyebrow || 'MODUL GURU')}</span><h1>${esc(config.title)}</h1><p>${esc(config.description || '')}</p></div>
      <div style="display:flex;gap:8px;align-items:center">
        ${config.allowPrint ? '<button type="button" id="crud-print-btn" class="btn secondary">🖨 Cetak / PDF</button>' : ''}
        <span class="settings-state" id="crud-status-badge">MEMUAT...</span>
      </div>
    </div>
    ${tabs.length > 1 ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px" id="crud-tabs">${tabs.map(t => `<button type="button" class="btn ${t.id === activeTab.id ? 'primary' : 'secondary'}" data-tab="${t.id}">${t.label}</button>`).join('')}</div>` : ''}
    ${config.allowAiImport ? `
    <section class="settings-card" style="margin-bottom:16px">
      <div class="settings-card-head"><span class="settings-icon">🤖</span><div><h2>Import Otomatis dari Dokumen / Screenshot (AI)</h2><p>Upload PDF, gambar/screenshot, CSV, atau teks — AI akan membaca dan memetakannya ke tab aktif.</p></div></div>
      <div class="settings-grid">
        <label class="setting-field"><span>Pilih File (PDF, Gambar, CSV, TXT, Docs)</span><input type="file" id="crud-ai-file" accept=".pdf,.png,.jpg,.jpeg,.webp,.csv,.txt,.doc,.docx,.xls,.xlsx"></label>
        <label class="setting-field"><span>Hasil Ekstraksi JSON (Otomatis oleh AI)</span><textarea id="crud-ai-json" rows="3" placeholder="Akan terisi otomatis setelah klik Baca Dokumen..."></textarea></label>
      </div>
      <div class="settings-actions" style="justify-content:flex-start;align-items:center">
        <button type="button" id="crud-ai-read" class="btn secondary">🤖 Baca Dokumen (AI)</button>
        <button type="button" id="crud-ai-import" class="btn primary">Import Semua ke Database</button>
        <span id="crud-ai-status" class="settings-feedback"></span>
      </div>
    </section>` : ''}
    <section class="settings-card" style="margin-bottom:16px">
      <div class="settings-card-head"><span class="settings-icon">${config.icon || '＋'}</span><div><h2 id="crud-form-title">Tambah ${activeTab.label}</h2><p>Data tersimpan ke sheet <code id="crud-sheet-name">${activeTab.id}</code>.</p></div></div>
      <form id="crud-form" class="settings-grid"></form>
      <div class="settings-actions" style="justify-content:flex-start;align-items:center">
        <button type="submit" form="crud-form" class="btn primary">Simpan Data</button>
        <span id="crud-feedback" class="settings-feedback"></span>
      </div>
    </section>
    <section class="settings-card">
      <div class="settings-card-head"><span class="settings-icon">▤</span><div><h2 id="crud-table-title">Daftar ${activeTab.label}</h2><p>Klik Edit untuk mengubah atau Hapus untuk menghapus baris.</p></div></div>
      <div class="table-wrap" id="crud-table-wrap"><p style="color:var(--muted)">Memuat data...</p></div>
    </section>`;

  const formEl = container.querySelector('#crud-form');
  const tableWrap = container.querySelector('#crud-table-wrap');
  const badge = container.querySelector('#crud-status-badge');
  const feedback = container.querySelector('#crud-feedback');

  if (config.allowPrint) {
    container.querySelector('#crud-print-btn')?.addEventListener('click', () => window.print());
  }

  if (config.allowAiImport) {
    const aiFile = container.querySelector('#crud-ai-file');
    const aiJson = container.querySelector('#crud-ai-json');
    const aiRead = container.querySelector('#crud-ai-read');
    const aiImport = container.querySelector('#crud-ai-import');
    const aiStatus = container.querySelector('#crud-ai-status');
    let fileB64 = '', fileMime = 'application/pdf';
    aiFile?.addEventListener('change', e => {
      const f = e.target.files?.[0];
      if (!f) return;
      fileMime = f.type || 'application/pdf';
      const r = new FileReader();
      r.onload = () => { fileB64 = String(r.result || '').replace(/^data:[^;]+;base64,/, ''); };
      r.readAsDataURL(f);
    });
    aiRead?.addEventListener('click', async () => {
      if (!fileB64) { aiStatus.textContent = 'Pilih file terlebih dahulu.'; return; }
      aiStatus.textContent = 'AI sedang membaca dokumen...';
      const fieldNames = activeTab.fields.map(f => typeof f === 'string' ? f : f.name);
      try {
        const res = await apiRequest('ai.parseDocument', { base64Data: fileB64, mimeType: fileMime, fields: fieldNames });
        if (!res?.success) { aiStatus.textContent = res?.message || 'Gagal membaca dokumen.'; return; }
        aiJson.value = res.jsonText || '';
        aiStatus.textContent = 'Berhasil dibaca AI! Klik Import Semua ke Database.';
      } catch (err) { aiStatus.textContent = err.message; }
    });
    aiImport?.addEventListener('click', async () => {
      let list = [];
      try { list = JSON.parse(aiJson.value.trim()); } catch { aiStatus.textContent = 'Format JSON tidak valid.'; return; }
      if (!Array.isArray(list) || !list.length) { aiStatus.textContent = 'JSON harus berupa array.'; return; }
      let ok = 0;
      aiStatus.textContent = `Mengimpor 0/${list.length}...`;
      for (const item of list) {
        try { await apiRequest('academic.save', { sheet: activeTab.id, record: item }); ok++; aiStatus.textContent = `Mengimpor ${ok}/${list.length}...`; } catch {}
      }
      aiStatus.textContent = `Selesai! ${ok}/${list.length} data tersimpan.`;
      await loadData();
    });
  }

  function renderForm() {
    container.querySelector('#crud-form-title').textContent = `Tambah ${activeTab.label}`;
    container.querySelector('#crud-table-title').textContent = `Daftar ${activeTab.label}`;
    container.querySelector('#crud-sheet-name').textContent = activeTab.id;
    formEl.innerHTML = activeTab.fields.map((f, idx) => {
      const name = typeof f === 'string' ? f : f.name;
      const opts = typeof f === 'object' && f.options ? f.options : null;
      const type = (typeof f === 'object' && f.type) || (name.includes('tanggal') ? 'date' : 'text');
      if (opts) {
        return `<label class="setting-field"><span>${name}</span><select name="${name}">${opts.map(o => `<option value="${esc(o)}">${esc(o)}</option>`).join('')}</select></label>`;
      }
      return `<label class="setting-field"><span>${name}${idx === 0 ? ' (opsional, otomatis)' : ''}</span><input type="${type}" name="${name}" placeholder="Masukkan ${name}"></label>`;
    }).join('');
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
        container.querySelector('#crud-form-title').textContent = `Edit ${activeTab.label}`;
        activeTab.fields.forEach(f => {
          const name = typeof f === 'string' ? f : f.name;
          const el = formEl.querySelector(`[name="${name}"]`);
          if (el) el.value = String(row[name] ?? '');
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
        } catch (err) { feedback.textContent = err.message; }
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

  container.querySelectorAll('#crud-tabs button').forEach(btn => {
    btn.addEventListener('click', () => {
      activeTab = tabs.find(t => t.id === btn.dataset.tab) || tabs[0];
      container.querySelectorAll('#crud-tabs button').forEach(b => {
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
      container.querySelector('#crud-form-title').textContent = `Tambah ${activeTab.label}`;
      await loadData();
    } catch (err) { feedback.textContent = err.message; }
  });

  renderForm();
  loadData();
}
