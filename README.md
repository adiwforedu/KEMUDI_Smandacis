# TEACHER WORKSPACE — CORE PLATFORM V4

Baseline pengembangan dari starter V3. Mempertahankan frontend dan halaman yang sudah ada, serta menambahkan fondasi spesifikasi autentikasi hybrid tanpa Firebase.

## Arsitektur
- Frontend: GitHub Pages (HTML/CSS/JavaScript)
- Backend: Google Apps Script
- Database: Google Sheets
- File: Google Drive
- API Gateway: Cloudflare Worker direkomendasikan
- Authentication: akun internal + Google Identity Services; tanpa Firebase
- Pengelola seluruh akun: Super Admin pusat

## Status
Ini adalah **starter implementasi CORE V4**, bukan sistem produksi. Endpoint login sengaja belum menerbitkan sesi dan belum menerima data nyata. Login Google, penerbitan/revokasi sesi, PBKDF2, rate limiting, gateway, bootstrap Super Admin, RBAC enforcement, dan pengujian keamanan wajib diselesaikan sebelum deployment produksi.

## Setup awal
1. Buat salinan repository V3 dan unggah isi folder ini ke branch pengembangan baru, misalnya `core-v4`.
2. Buat spreadsheet database privat.
3. Buat Script Properties `TW_DATABASE_ID` pada project Apps Script.
4. Salin file `.gs` ke project Apps Script dan siapkan sheet sesuai `database/schema-v4.md`.
5. Jangan aktifkan login produksi sebelum hardening keamanan dan gateway selesai.
6. Atur GitHub Pages dari branch yang telah diuji.

## Keamanan
Jangan simpan password, token, secret, atau data pribadi murid di GitHub. Jangan membagikan database Sheets ke publik.


## CORE PLATFORM V4.1.1 — PDF & Print
Tambahan spesifikasi dan fondasi Universal PDF/Print Engine tersedia pada `docs/pdf-export-v4.1.1.md`, `assets/js/services/pdf-export.js`, `assets/css/print.css`, dan `backend/apps-script/PdfExportV41.gs`. Integrasikan ke setiap modul setelah hak akses server-side tersedia. Unduh PDF bernama pasti harus melalui endpoint gateway terotorisasi; `window.print()` hanya dapat menyarankan nama melalui judul dokumen dan perilakunya bergantung browser.
\n\n## CORE PLATFORM V4.2 — Universal Document & PDF Engine\nSee `docs/core-platform-v4.2.md`. The Document Center is registered at `#documents` and provides role-separated document catalogs, context-sensitive template preview, print layout, and filename convention. Live data and secure direct PDF download remain gated on production authentication, RBAC, data adapters, and gateway integration.\n