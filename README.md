# TEACHER WORKSPACE

Platform terintegrasi untuk administrasi dan pembelajaran guru SMA.

## Teknologi
- Frontend: HTML, CSS, JavaScript ES Modules
- Hosting frontend: GitHub Pages
- Backend target: Google Apps Script
- Database target: Google Sheets
- Penyimpanan dokumen target: Google Drive

## Menjalankan
Aktifkan GitHub Pages melalui Settings → Pages → Deploy from a branch → `main` → `/ (root)`.

## Modul antarmuka
Dashboard, Identitas Akademik, Perencanaan, Jadwal, Presensi, Jurnal, Asesmen, Nilai, Bank Materi, Portofolio, Laporan, Pengaturan Sistem, dan Tentang Aplikasi.

## Pengaturan Sistem
Halaman Pengaturan Sistem menyediakan editor dinamis untuk identitas/branding, konten Tentang Aplikasi, hero banner, menu navigasi, dan popup. Pada versi starter ini, tombol Simpan Draf menyimpan konfigurasi ke localStorage browser. Ini belum merupakan penyimpanan terpusat dan belum boleh dianggap sebagai sistem admin multi-sekolah produksi.

## Keamanan dan tahap berikutnya
Sebelum digunakan dengan data nyata, implementasikan autentikasi dan otorisasi server-side, pemisahan tenant/sekolah, validasi seluruh input, audit log, backup, serta penyimpanan konfigurasi pada Google Sheets melalui Google Apps Script. Jangan menyimpan kredensial atau data pribadi peserta didik di repository publik.
