# TEACHER WORKSPACE — CORE PLATFORM V4.1
Paket ini memperluas spesifikasi dan fondasi impor di atas starter CORE V4.

Isi:
- docs/core-platform-v4.1.md — spesifikasi teknis dan acceptance tests.
- database/schema-v4.1.md — skema database single-school.
- backend/apps-script/ImportV41.gs — parser CSV, preview validation, dan adapter XLSX.
- templates/ — template CSV murid dan guru.

Batas implementasi:
Paket V4 asal belum memiliki autentikasi sesi produksi, API gateway yang terhubung, atau RBAC enforcement. Endpoint impor publik sengaja tidak diaktifkan. Fungsi impor adalah fondasi backend; jangan hubungkan ke doPost sampai gateway assertion dan izin students.import / teachers.import tervalidasi di server.
Tidak ada Firebase. Spreadsheet tetap privat.
