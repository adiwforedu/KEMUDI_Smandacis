/**
 * Universal PDF/Print helper for Teacher Workspace.
 * The caller must pass trusted UI labels from the active route; identity/authorization
 * is always resolved on the server for downloadable PDFs.
 */
const PDF_EXPORT = (() => {
  const clean = (value, fallback='DOKUMEN') => {
    const s = String(value ?? '').normalize('NFKD')
      .replace(/[\\u0300-\\u036f]/g,'')
      .toUpperCase().replace(/[^A-Z0-9]+/g,'-')
      .replace(/^-+|-+$/g,'').slice(0,48);
    return s || fallback;
  };

  function makeFilename({role, menu, documentType, context, date}) {
    const parts = [
      'TEACHER-WORKSPACE',
      clean(role, 'PENGGUNA'),
      clean(menu),
      documentType ? clean(documentType) : '',
      context ? clean(context) : '',
      date || new Date().toISOString().slice(0,10)
    ].filter(Boolean);
    return parts.join('_') + '.pdf';
  }

  function print({role, menu, documentType, context, title, contentElement, orientation='portrait'}) {
    if (!contentElement) throw new Error('Konten dokumen tidak ditemukan.');
    const filename = makeFilename({role, menu, documentType, context});
    const previousTitle = document.title;
    document.title = filename.replace(/\\.pdf$/i,'');
    contentElement.dataset.printOrientation = orientation;
    window.print();
    // Restore title after print dialog has been initiated.
    window.setTimeout(() => { document.title = previousTitle; }, 1000);
    return filename; // Browser controls the final Save as PDF dialog behavior.
  }

  return Object.freeze({makeFilename, print});
})();
export { PDF_EXPORT };
