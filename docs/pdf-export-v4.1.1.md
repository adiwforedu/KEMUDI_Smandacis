# CORE PLATFORM V4.1.1 — Universal PDF & Print Engine

## Tujuan
Menyediakan tindakan Cetak dan Unduh PDF yang konsisten pada seluruh modul Guru dan Murid. Nama file mengikuti role, menu aktif, sub-menu/jenis dokumen, dan konteks yang aman untuk dibagikan.

## UX wajib
Setiap halaman data/dokumen yang dapat diekspor menampilkan:
- Cetak
- Unduh PDF
Keduanya mengekspor konten dokumen yang sedang dipilih, bukan seluruh tampilan aplikasi.

## Tata letak
- Default A4; Portrait untuk profil, daftar, rekap vertikal; Landscape untuk tabel lebar, jadwal, rekap kolom banyak.
- Margin rekomendasi: 15 mm kiri/kanan, 14 mm atas, 16 mm bawah; dokumen resmi dapat memakai konfigurasi khusus.
- Font utama Arial/Inter/system sans-serif; isi 9.5–11 pt, judul 16–20 pt, subjudul 11–13 pt.
- Line-height 1.35–1.5; tabel 8.5–10 pt; padding sel 5–7 pt.
- Warna teks kontras tinggi; latar dekoratif, gradient, sidebar, topbar, tombol, dan kontrol interaktif disembunyikan saat cetak.
- Header tabel diulang pada halaman berikutnya; baris diupayakan tidak terbelah.
- Gambar dibatasi agar tidak melampaui area cetak; URL gambar eksternal harus selesai dimuat sebelum ekspor.
- Footer dapat memuat nama aplikasi, waktu cetak, dan nomor halaman (bergantung metode render).
- Jangan memotong teks, kolom, tanda tangan, atau identitas dokumen. Gunakan landscape atau skala yang wajar jika tabel lebar.

## Penamaan file
Pola:
TEACHER-WORKSPACE_{ROLE}_{MENU}_{SUBMENU/DOCTYP}_{CONTEXT}_{YYYY-MM-DD}.pdf

Contoh:
- TEACHER-WORKSPACE_GURU_PRESENSI_REKAP-X-1_2026-12-30.pdf
- TEACHER-WORKSPACE_GURU_PERENCANAAN-MODUL-AJAR_PJOK-X_2026-12-30.pdf
- TEACHER-WORKSPACE_MURID_HASIL-ASESMEN_SEMESTER-1_2026-12-30.pdf
- TEACHER-WORKSPACE_MURID_PORTOFOLIO_X-1_2026-12-30.pdf

Sanitasi: uppercase, spasi menjadi '-', hapus karakter ilegal, ringkas separator berulang, batasi panjang komponen, jangan masukkan NISN/NIP penuh, email, token, atau data sensitif ke nama file. Gunakan ID/kode kelas non-sensitif bila perlu.

## Implementasi
- Browser print: `window.print()` dengan print stylesheet dan `document.title` diset sementara sebagai nama file yang disarankan. Browser mungkin tetap meminta nama berbeda; karena itu tidak boleh dijanjikan sebagai unduhan otomatis dengan nama pasti.
- Unduh PDF dengan nama deterministik: endpoint Apps Script yang terotorisasi menghasilkan PDF Blob dan menetapkan nama file. Endpoint wajib diakses melalui Cloudflare Worker/API gateway dengan sesi aktif dan permission check. Jangan expose Apps Script Web App publik tanpa otorisasi.
- Ekspor hanya data yang boleh dilihat user. Guru dibatasi assignment/kelasnya; murid hanya data miliknya.
- Catat audit export: actor, role, menu, document type, timestamp, status; jangan simpan isi dokumen atau token di log.

## API contract
`document.export.pdf` input:
- `menuKey`, `documentType`, `contextLabel`, `orientation`, `filters`
- server derives actor and role from verified session, never from client payload
- server re-fetches authorized data; do not trust arbitrary HTML/data sent by browser
- response: PDF blob with Content-Type application/pdf and Content-Disposition attachment; filename from server naming policy.

`document.print` is client-side and uses same print-content component and CSS.

## Quality gates
- A4 portrait/landscape test on Chrome, Edge, Firefox, Android Chrome, iOS Safari.
- Verify no clipping, blank pages, broken table rows, missing fonts/images.
- Long names, long text, 1/2/10+ pages, empty states, wide tables.
- Check that menu-specific filename matches selected role/menu and uses safe characters.
- Verify student cannot export another student's records and teacher cannot export outside assigned classes.
- Verify export permission and audit log.
