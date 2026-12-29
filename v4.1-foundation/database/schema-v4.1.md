# TEACHER WORKSPACE — CORE PLATFORM V4.1
## Single-school identity and import schema

Semua identitas disimpan sebagai STRING. NISN/NIP tidak boleh dikonversi menjadi angka. Spreadsheet database tetap privat.

### Core tables
- Users: user_id, username, email, display_name, user_type, status, password_salt, password_hash, must_change_password, created_at, updated_at
- UserIdentities: identity_id, user_id, provider, provider_subject, verified_at, status
- Roles, Permissions, RolePermissions, UserRoles
- Sessions: session_id, user_id, token_hash, created_at, expires_at, revoked_at, last_seen_at
- StudentProfiles: user_id, nisn, nisn_normalized, nis, full_name, gender, birth_date, email, phone, address, status, created_at, updated_at
- TeacherProfiles: user_id, nip, nip_normalized, full_name, email, phone, employment_status, status, created_at, updated_at
- Classes: class_id, academic_year, grade_level, class_name, status
- StudentEnrollments: enrollment_id, user_id, academic_year, class_id, grade_level, enrollment_status, source_import_id, created_at, updated_at
- TeacherAssignments: assignment_id, user_id, assignment_type, subject_id, class_id, scope_json, status, valid_from, valid_until
- ImportJobs: import_id, import_type, source_name, source_format, academic_year, mode, status, total_rows, created_rows, updated_rows, skipped_rows, error_rows, initiated_by, started_at, completed_at
- ImportErrors: error_id, import_id, source_row, identifier, field_name, error_code, message, created_at
- ImportMappings: mapping_id, import_type, source_header, target_field, active, updated_by, updated_at
- AuditLogs: audit_id, actor_user_id, action, resource, resource_id, timestamp, result, metadata_json

### Unique constraints (application-enforced)
- Users.username unique
- StudentProfiles.nisn_normalized unique
- TeacherProfiles.nip_normalized unique
- One active enrollment per user and academic year
- ImportJobs.import_id unique

### Import behavior
- Student and teacher imports are separate workflows.
- Preview is mandatory before commit.
- Duplicate identifiers in one file are rejected as row errors.
- Existing identities are updated by NISN/NIP; new identities are provisioned under the account onboarding policy.
- Blank source values never overwrite existing nonblank values by default.
- Password hashes, roles, permissions, sessions, and Super Admin fields are never imported.
- Users missing from a later file are not deleted or disabled automatically.

### Automatic promotion / academic-year rollover
Automatic promotion means a committed student roster for a selected academic year creates/updates StudentEnrollments using the incoming grade and class. It is not a blind +1 for all accounts.
- Prior-year enrollments remain as history.
- New-year enrollment is created/updated.
- Graduated status requires an explicit source status or administrator confirmation.
- Students absent from the new file are marked needs_review, not deleted.
- Academic year is mandatory for student imports.
- Preview shows class/grade transitions and anomalies.

### Security
NISN/NIP are identifiers, not secrets. Internal login requires a separate password. Production requires a tested password KDF (PBKDF2 or stronger), per-account salt, rate limiting, progressive lockout, random session tokens, server-side token-hash storage, gateway origin/CSRF controls, and audited admin actions. The starter SHA-256 password function is not production-safe.
