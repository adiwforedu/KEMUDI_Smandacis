# CORE PLATFORM V4.1 — Technical specification

## Decisions
- Single school; no multi-tenant routing in V4.1.
- Separate Student Import and Teacher Import workflows.
- Student login: NISN + separate internal password.
- Teacher login: NIP + internal password; Google identity may be linked only to a pre-provisioned account if hybrid Google login is enabled.
- Automatic year rollover uses imported enrollment data and preserves history.
- No Firebase. Retain GitHub Pages + Apps Script + Sheets + Drive + optional Cloudflare Worker.

## Findings from uploaded V4 ZIP
- V4 is a starter, not production-ready.
- Login verifies a SHA-256 digest but deliberately does not issue a session.
- auth.me and server-side logout revocation are placeholders.
- session.js stores only a UI marker; API_BASE_URL is empty.
- No import UI, import endpoints, student/teacher profile, enrollment, or import history tables exist.
- Login currently asks for username/email, not NISN/NIP.
Therefore production login/import must not be enabled yet.

## Import pipeline
1. Admin selects Student Import or Teacher Import.
2. Upload CSV or XLSX.
3. Parse into temporary staging data; normalize headers and map columns.
4. Validate required identifier, duplicate IDs, lengths, allowed values; require academic year for students.
5. Preview counts and row errors. Preview makes no live-table changes.
6. Commit after explicit confirmation and fresh admin authorization.
7. Batch upsert profiles/enrollments and write ImportJobs, ImportErrors, AuditLogs.
8. Provide a result report.

## Formats
- CSV UTF-8: Utilities.parseCsv.
- XLSX: convert a temporary Drive upload to Google Sheets using Advanced Drive service, read it, then trash the temporary conversion.
- Google Sheets source can be added as a later adapter.
- Restrict file size and MIME type. Do not expose Drive IDs or temporary file links.

## Import rules
- Upsert students by NISN and teachers by NIP.
- Empty cells do not erase existing values by default.
- Exclude password, password_hash, password_salt, role, permissions, sessions, and Super Admin fields.
- No deletion of accounts absent from a file.
- Duplicate identifiers are row errors.

## Automatic promotion
Student import requires academic_year (e.g. 2026-2027). Incoming grade_level and class_name are authoritative for that year. Create/update StudentEnrollments and retain prior-year history. Missing rows become needs_review, not deleted or automatically graduated. Preview must display transitions and anomalies.

## Gateway-only API contract
- admin.students.import.preview / commit
- admin.teachers.import.preview / commit
- admin.import.job.get
- admin.import.template.get

Every route must verify a live session and the relevant permission (students.import / teachers.import) server-side. Never trust role or actor IDs from the browser. Gateway-to-Apps-Script trust needs a signed short-lived server assertion. These routes are intentionally not connected in this package because the V4 ZIP contains no deployed gateway implementation or production session validation.

## Acceptance tests
- Leading zeros in NISN/NIP remain intact.
- Duplicate IDs are reported and not committed.
- Preview makes no live data changes.
- Re-import updates the same user_id.
- Blank cells do not erase data by default.
- Promotion creates a new year's enrollment and preserves history.
- Missing students are flagged for review only.
- Import cannot alter credentials, roles, permissions, sessions, or Super Admin.
- Non-admin and expired-session requests are rejected server-side.
- Each commit creates ImportJobs and AuditLogs records.
