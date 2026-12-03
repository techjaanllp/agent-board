---
name: security-checklist
description: Security checklist for web/API backends, mobile apps (Android/iOS), and desktop/Electron apps, based on OWASP. Use when building or auditing anything touching auth, data, network or files.
---

# Security checklist

## All
- No secrets in source, logs, or client bundles; use env vars / secret stores; rotate if leaked.
- Validate and encode all input/output; least privilege; deny by default.
- Dependencies: run audit (`npm audit`, `pip-audit`, `flutter pub outdated`); pin and update.
- HTTPS/TLS only; no disabled certificate checks.

## Web / API (OWASP Top 10)
- Authn/authz on every endpoint (check object ownership, not just login). Rate-limit auth; hash passwords (argon2/bcrypt).
- Injection: parameterised queries/ORM, no string-built SQL/shell. XSS: escape output, CSP. CSRF protection for cookie auth. Restrict CORS.
- Safe file uploads (type, size, storage outside web root). Secure headers. No verbose errors in prod. Log security events.

## Mobile
- Tokens in Keychain/Keystore (flutter_secure_storage, expo-secure-store), never plain prefs. Minimal permissions, requested at use.
- Assume the app bundle is public: no API secrets inside. Validate deep links/intents. Certificate pinning for high-risk apps. Disable debug in release.

## Desktop / Electron
- contextIsolation on, nodeIntegration off, sandbox on, strict CSP, validated IPC, no remote content in privileged windows.
- Signed builds and signed auto-updates. Store secrets with OS keychain (safeStorage).

## Privacy
- Collect the minimum; document data use; support deletion/export where required; no PII in analytics or logs.
