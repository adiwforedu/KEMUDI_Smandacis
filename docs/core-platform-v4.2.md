# CORE PLATFORM V4.2 — Universal Document & PDF Engine

## Scope
V4.2 adds a reusable Document Center for teacher and student document categories. It extends V4.1.1; it does not replace the existing architecture or introduce Firebase.

## Included in this package
- `assets/js/modules/documents/registry.js`: declarative registry of teacher/student document types, groups, orientation, and context.
- `assets/js/modules/documents/document-center.js`: role-separated document catalog, context input, template preview, print/save-as-PDF action.
- `assets/css/documents.css`: responsive Document Center and print sheet styles.
- `assets/js/services/pdf-export.js`: existing filename helper reused.
- Navigation and router entry for `#documents`.

## Document catalog
### Teacher
Academic calendar, teaching schedule, Prota, Promes, teaching module, RPP, LKPD, teaching materials, assessment instrument, grade recap, teaching journal.
### Student
Teaching materials, LKPD/tasks, lesson schedule, academic calendar, assessment results, learning portfolio, reflection sheet.

## Important implementation boundary
The current V4.1.1 ZIP is a starter: most teacher modules are placeholders, no student login/workspace is implemented, no production session validation exists, and no live academic data adapters are available. Consequently this V4.2 package provides the Document Registry, responsive catalog, layout/template preview, print flow, and naming logic. The preview explicitly identifies itself as a template preview and does not fabricate real academic records. The role switch is a design preview, not an authentication or authorization boundary.

`Simpan sebagai PDF` opens the browser print dialog; choose "Save as PDF". Browser behavior can vary and may ask the user to confirm the filename. Deterministic direct PDF download requires the production API gateway, validated session, record-level authorization, and server-side PDF response. Do not expose a public Apps Script endpoint or accept arbitrary HTML from the browser.

## Required next integration steps
1. Implement verified authentication/session and server-side RBAC.
2. Implement student and teacher data modules and their API adapters.
3. Connect each registry item to a server-authorized document data adapter.
4. Build per-document production templates (not generic placeholder template).
5. Implement gateway route `document.export.pdf` with server-derived actor/role, permission checks, server-rendered data, and Content-Disposition filename.
6. Add audit log for print/export and test all supported browsers/devices.

## Print rules
- A4 portrait or landscape based on document registry.
- Hide navigation and interactive controls.
- Use repeatable table headers, avoid row splitting, preserve images and text.
- Context is sanitized for filenames. Never put full NISN, NIP, email, or tokens in a filename.
- Export only records the current actor is authorized to view.
