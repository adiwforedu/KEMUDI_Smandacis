# TEACHER WORKSPACE V4 — Database schema baseline

Semua tabel berikut berada di Google Sheets. Kolom ID adalah UUID/string unik, bukan nomor baris. Semua tabel domain wajib memiliki `school_id` saat multi-tenant diaktifkan.

## Core identity
- **Users**: user_id, school_id, username, email, display_name, status, password_salt, password_hash, created_at, updated_at
- **UserIdentities**: identity_id, user_id, provider (`google`/`internal`), provider_subject, verified_at, status
- **Roles**: role_id, role_key, role_name, scope, status
- **Permissions**: permission_id, permission_key, description
- **RolePermissions**: role_id, permission_id
- **UserRoles**: user_id, role_id, school_id, valid_from, valid_until, status
- **TeacherAssignments**: assignment_id, user_id, school_id, assignment_type, subject_id, class_id, scope_json, status
- **Sessions**: session_id, user_id, token_hash, created_at, expires_at, revoked_at, last_seen_at
- **AuditLogs**: audit_id, actor_user_id, school_id, action, resource, resource_id, timestamp, result, metadata_json

## Bootstrap
Super Admin pusat dibuat secara manual oleh pemilik proyek melalui prosedur bootstrap terpisah. Tidak ada endpoint publik untuk membuat Super Admin atau menaikkan role. Kredensial awal tidak boleh ditulis di source code atau sheet yang dapat diakses publik.

## Security note
Hash SHA-256 tunggal pada contoh starter bukan standar password production. Sebelum autentikasi internal diaktifkan, gunakan password KDF yang sesuai (mis. PBKDF2 dengan iterasi memadai) melalui implementasi yang telah diuji, rate limiting, lockout bertahap, session token acak, penyimpanan hash token, dan gateway server-side. Jangan menganggap login starter ini siap produksi.
