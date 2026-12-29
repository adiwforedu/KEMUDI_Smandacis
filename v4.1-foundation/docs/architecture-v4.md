# Architecture V4

GitHub Pages serves static UI. A Cloudflare Worker is the recommended API gateway/proxy; Google Apps Script remains the business backend. Google Sheets stores structured records; Drive stores files. Firebase is not used.

Authentication is hybrid: internal username/password and Google Identity Services. Both identities map to one internal `user_id`. Google ID tokens must be verified server-side (audience, issuer, expiry, signature) before identity linking. Do not trust an email field sent by the browser.

All accounts are provisioned by the central Super Admin. School admins may administer delegated school operations but cannot create or grant central administrator roles. Authorization is enforced server-side with RBAC + permission + assignment scope. Hiding menus is UX only.

Deployment note: Apps Script ContentService responses can redirect and browser CORS behavior must be tested. Do not publish a direct browser-to-GAS integration as secure until the gateway flow, token forwarding, origin restrictions, and session revocation are verified.
