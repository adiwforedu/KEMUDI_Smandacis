import { DOCUMENT_REGISTRY, getDocuments } from './registry.js';
import { PDF_EXPORT } from '../../services/pdf-export.js';
import { apiRequest } from '../../services/api.js';

const SHEET_MAP = {
  prota: 'PROGRAM_TAHUNAN',
  promes: 'PROGRAM_SEMESTER',
  modul: 'MODUL_AJAR',
  rpp: 'MODUL_AJAR',
  jadwal: 'JADWAL_GURU',
  presensi: 'PRESENSI',
  jurnal: 'JURNAL_MENGAJAR',
  asesmen: 'ASESMEN',
  nilai: 'NILAI',
  laporan: 'LAPORAN'
};

function resolveSheetForDoc(doc) {
  const key = `${doc.id} ${doc.title}`.toLowerCase();
  for (const [k, sheet] of Object.entries(SHEET_MAP)) {
    if (key.includes(k)) return sheet;
  }
  return '';
}

const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
}[ch]));

function documentCard(doc) {
  return `<button class="doc-card" type="button" data-doc-id="${doc.id}">
    <span class="doc-card-icon">▤</span>
    <span class="doc-card-copy"><strong>${escapeHtml(doc.title)}</strong><small>${escapeHtml(doc.group)} · ${escapeHtml(doc.orientation === 'landscape' ? 'A4 Landscape' : 'A4 Portrait')}</small><small>${escapeHtml(doc.description)}</small></span>
    <span class="doc-card-arrow" aria-hidden="true">›</span>
  </button>`;
}

function previewMarkup(doc, context) {
  const roleLabel = doc.role === 'teacher' ? 'GURU' : 'MURID';
  const ctx = context.trim() || 'UMUM';
  return `<article class="document-sheet ${doc.orientation}" id="tw-document-preview">
    <header class="document-sheet-header">
      <div class="document-brand"><span class="document-brand-mark">TW</span><span><b>TEACHER WORKSPACE</b><small>INTEGRATED TEACHER &amp; STUDENT PLATFORM</small></span></div>
      <div class="document-kind">${roleLabel} · DOKUMEN AKADEMIK</div>
    </header>
    <div class="document-sheet-body">
      <p class="document-eyebrow">${escapeHtml(doc.group)}</p>
      <h1>${escapeHtml(doc.title)}</h1>
      <p class="document-description">${escapeHtml(doc.description)}</p>
      <div class="document-meta"><div><small>KONTEKS DOKUMEN</small><b>${escapeHtml(ctx)}</b></div><div><small>FORMAT</small><b>A4 ${doc.orientation.toUpperCase()}</b></div><div><small>STATUS</small><b>PRATINJAU TEMPLATE</b></div></div>
      <section class="document-placeholder" id="doc-live-content"><h2>Konten dokumen</h2>
        <p>Memuat data dari database...</p>
      </section>
      <div class="document-notice">Ini adalah pratinjau struktur template V4.2, bukan dokumen akademik final. Jangan digunakan sebagai dokumen resmi sebelum sumber data terhubung dan diverifikasi.</div>
    </div>
    <footer class="document-sheet-footer"><span>TEACHER WORKSPACE · ${roleLabel}</span><span>Pratinjau dokumen</span></footer>
  </article>`;
}

export function renderDocumentCenter(container) {
  let role = 'teacher';
  let selected = null;
  container.innerHTML = `
    <section class="document-center">
      <div class="document-center-hero"><div><span class="eyebrow">UNIVERSAL DOCUMENT ENGINE · V4.2</span><h1>Document Center</h1><p>Pilih dokumen, tentukan konteks, periksa tata letak, lalu cetak atau simpan sebagai PDF.</p></div><span class="document-hero-mark">PDF</span></div>
      <div class="document-role-switch" role="group" aria-label="Lingkungan dokumen">
        <button type="button" class="role-choice active" data-role="teacher">▣ Workspace Guru</button>
        <button type="button" class="role-choice" data-role="student">🎓 Workspace Murid</button>
      </div>
      <div class="document-center-grid">
        <section class="document-library panel"><div class="panel-heading"><div><span class="eyebrow">DOCUMENT REGISTRY</span><h2>Pilih dokumen</h2></div><span class="doc-count" id="doc-count"></span></div><div id="document-list"></div></section>
        <section class="document-workspace">
          <div class="panel document-config"><div class="panel-heading"><div><span class="eyebrow">KONFIGURASI</span><h2 id="selected-title">Pilih jenis dokumen</h2></div></div>
            <label class="document-field">Konteks / keterangan dokumen<input id="document-context" type="text" placeholder="Contoh: PJOK · Kelas X · Semester 1"></label>
            <label class="document-field">Orientasi halaman<select id="document-orientation"><option value="portrait">A4 Portrait</option><option value="landscape">A4 Landscape</option></select></label>
            <div class="document-actions"><button type="button" class="button-primary" id="document-print" disabled>▣ Cetak</button><button type="button" class="button-secondary" id="document-pdf" disabled>⇩ Simpan sebagai PDF</button></div>
            <p class="document-help">Simpan sebagai PDF menggunakan dialog cetak browser. Nama file yang disarankan mengikuti menu dokumen; browser dapat meminta konfirmasi nama file.</p>
          </div>
          <div class="document-preview-wrap"><div class="preview-toolbar"><b>Pratinjau dokumen</b><span id="preview-format">Belum dipilih</span></div><div id="document-preview" class="document-preview"><div class="preview-empty">Pilih salah satu dokumen untuk melihat pratinjau template.</div></div></div>
        </section>
      </div>
    </section>`;

  const list = container.querySelector('#document-list');
  const count = container.querySelector('#doc-count');
  const contextInput = container.querySelector('#document-context');
  const orientation = container.querySelector('#document-orientation');
  const preview = container.querySelector('#document-preview');
  const printBtn = container.querySelector('#document-print');
  const pdfBtn = container.querySelector('#document-pdf');

  function renderList() {
    const docs = getDocuments(role);
    count.textContent = `${docs.length} dokumen`;
    const groups = [...new Set(docs.map(d => d.group))];
    list.innerHTML = groups.map(group => `<div class="document-group"><h3>${escapeHtml(group)}</h3>${docs.filter(d=>d.group===group).map(documentCard).join('')}</div>`).join('');
    list.querySelectorAll('[data-doc-id]').forEach(btn => btn.addEventListener('click', () => selectDocument(DOCUMENT_REGISTRY.find(d=>d.id===btn.dataset.docId))));
  }

  function selectDocument(doc) {
    selected = doc;
    list.querySelectorAll('.doc-card').forEach(el => el.classList.toggle('selected', el.dataset.docId === doc.id));
    container.querySelector('#selected-title').textContent = doc.title;
    orientation.value = doc.orientation;
    contextInput.value = '';
    printBtn.disabled = false;
    pdfBtn.disabled = false;
    updatePreview();
  }

  function updatePreview() {
    if (!selected) return;
    preview.innerHTML = previewMarkup({...selected,orientation:orientation.value}, contextInput.value);
    container.querySelector('#preview-format').textContent = `A4 ${orientation.value.toUpperCase()}`;
    const liveEl = preview.querySelector('#doc-live-content');
    const sheet = resolveSheetForDoc(selected);
    if (liveEl) {
      if (!sheet) {
        liveEl.innerHTML = `<h2>Konten dokumen</h2><p>Template <b>${escapeHtml(selected.title)}</b> siap dicetak.</p>`;
      } else {
        apiRequest('academic.list', { sheet }).then(res => {
          const rows = Array.isArray(res?.data) ? res.data : [];
          if (!rows.length) {
            liveEl.innerHTML = `<h2>Data ${escapeHtml(selected.title)}</h2><p>Belum ada data pada sheet <code>${sheet}</code>.</p>`;
            return;
          }
          const cols = Object.keys(rows[0]);
          liveEl.innerHTML = `<h2>Data ${escapeHtml(selected.title)}</h2>
            <table style="width:100%;border-collapse:collapse;font-size:11px;margin-top:8px">
              <thead><tr>${cols.map(c => `<th style="text-align:left;padding:6px;border:1px solid #cbd5e1;background:#f1f5f9">${escapeHtml(c)}</th>`).join('')}</tr></thead>
              <tbody>${rows.map(r => `<tr>${cols.map(c => `<td style="padding:6px;border:1px solid #cbd5e1">${escapeHtml(r[c])}</td>`).join('')}</tr>`).join('')}</tbody>
            </table>`;
        }).catch(() => {
          liveEl.innerHTML = `<h2>Data ${escapeHtml(selected.title)}</h2><p>Gagal memuat data dari database.</p>`;
        });
      }
    }
  }

  function doPrint() {
    if (!selected) return;
    const node = preview.querySelector('#tw-document-preview');
    const filename = PDF_EXPORT.makeFilename({
      role: selected.role === 'teacher' ? 'GURU' : 'MURID',
      menu: selected.menu,
      documentType: selected.title,
      context: contextInput.value || 'UMUM'
    });
    const oldTitle = document.title;
    document.title = filename.replace(/\.pdf$/i,'');
    node.dataset.printOrientation = orientation.value;
    document.body.classList.add('tw-printing');
    window.print();
    document.body.classList.remove('tw-printing');
    document.title = oldTitle;
  }

  container.querySelectorAll('[data-role]').forEach(btn => btn.addEventListener('click', () => {
    role = btn.dataset.role;
    selected = null;
    container.querySelectorAll('.role-choice').forEach(el=>el.classList.toggle('active',el===btn));
    container.querySelector('#selected-title').textContent = 'Pilih jenis dokumen';
    contextInput.value = '';
    printBtn.disabled = true; pdfBtn.disabled = true;
    preview.innerHTML = '<div class="preview-empty">Pilih salah satu dokumen untuk melihat pratinjau template.</div>';
    container.querySelector('#preview-format').textContent = 'Belum dipilih';
    renderList();
  }));
  contextInput.addEventListener('input', updatePreview);
  orientation.addEventListener('change', updatePreview);
  printBtn.addEventListener('click', doPrint);
  pdfBtn.addEventListener('click', doPrint);
  renderList();
}
