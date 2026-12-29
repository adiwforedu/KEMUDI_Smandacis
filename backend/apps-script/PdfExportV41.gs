/**
 * Server-side PDF naming helper.
 * Call only after gateway session validation and record-level authorization.
 * This helper does not itself authenticate callers.
 */
function twPdfSafePart_(value, fallback) {
  const result = String(value == null ? '' : value).normalize('NFKD')
    .replace(/[\\u0300-\\u036f]/g, '')
    .toUpperCase().replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '').slice(0, 48);
  return result || fallback;
}

function twPdfBuildFilename_(meta) {
  const parts = [
    'TEACHER-WORKSPACE',
    twPdfSafePart_(meta.role, 'PENGGUNA'),
    twPdfSafePart_(meta.menu, 'DOKUMEN')
  ];
  if (meta.documentType) parts.push(twPdfSafePart_(meta.documentType, 'DOKUMEN'));
  if (meta.context) parts.push(twPdfSafePart_(meta.context, 'UMUM'));
  const date = /^\\d{4}-\\d{2}-\\d{2}$/.test(String(meta.date || ''))
    ? meta.date : Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  return parts.join('_') + '_' + date + '.pdf';
}

/**
 * Render a server-generated HTML document to PDF.
 * `html` must be created server-side from authorized records, never accepted as
 * arbitrary client HTML. Caller must enforce export permission before calling.
 */
function twPdfCreateBlob_(html, meta) {
  if (typeof html !== 'string' || !html.trim()) throw new Error('Konten PDF kosong.');
  const output = HtmlService.createHtmlOutput(html)
    .setTitle('Teacher Workspace - ' + String(meta.menu || 'Dokumen'));
  const blob = output.getBlob().getAs(MimeType.PDF);
  return blob.setName(twPdfBuildFilename_(meta));
}
