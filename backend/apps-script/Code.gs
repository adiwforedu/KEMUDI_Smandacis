/**
 * TEACHER WORKSPACE - Backend starter
 * Deploy sebagai Web App setelah fungsi autentikasi dan otorisasi selesai.
 * Jangan gunakan endpoint ini untuk data nyata sebelum kontrol akses diterapkan.
 */
function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, app: 'Teacher Workspace', status: 'backend-starter' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: false, message: 'API belum dikonfigurasi.' }))
    .setMimeType(ContentService.MimeType.JSON);
}
