# Arsitektur TEACHER WORKSPACE

- Frontend statis: GitHub Pages (HTML, CSS, JavaScript ES Modules).
- Backend: Google Apps Script Web App.
- Database: Google Sheets dengan pemisahan tenant/sekolah di backend.
- Penyimpanan dokumen: Google Drive.

GitHub Pages tidak menjalankan file `.gs`. Folder `backend/apps-script` adalah source backend untuk dipindahkan atau disinkronkan ke project Google Apps Script.

## Prinsip keamanan
- Otorisasi tenant dilakukan di backend pada setiap permintaan.
- Jangan percaya `school_id` yang dikirim frontend tanpa memvalidasi keanggotaan pengguna.
- Simpan rahasia di Script Properties.
- Jangan menyimpan password atau token sensitif di repository publik.
- Siapkan audit log dan backup sebelum data produksi digunakan.
