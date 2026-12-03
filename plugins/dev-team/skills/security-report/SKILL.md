---
name: security-report
description: Template and rules for writing the security test report and per-developer fix lists, with severity scoring and retest tracking. Use when finishing a security audit or retest.
---

# Security report format

Write to `security/SECURITY_REPORT.md`, plus `security/FIXES_developer.md` containing the fix items for the developer (tag each with its area, client or server). Create the `security/` folder if missing.

## SECURITY_REPORT.md
1. **Summary:** date, app/version/commit, verdict (PASS / PASS WITH WARNINGS / FAIL), counts by severity.
2. **Scope and environment:** targets (local URLs), stack and versions, test users, tools and versions, what was NOT tested and why.
3. **Findings table:** ID, title, severity, status (open / fixed / accepted / suspected), component, CVE/CWE/OWASP reference.
4. **Finding details** (one block each):
   - Severity and CVSS vector if applicable; exploited-in-the-wild? (for CVEs)
   - Location (`file:line` or endpoint), description, impact
   - Reproduction steps and evidence (link to `security/evidence/...`)
   - **Fix:** specific code/config/upgrade change, with a short example
   - **Retest:** exact command/request and expected result
   - Owner role: developer (client or server) / release-engineer
5. **Latest-vulnerability research:** table of CVEs/advisories checked: ID, component+version, affected?, fixed version, source URL, date.
6. **Positive observations** (controls that worked), **Recommendations** (process/hardening), **Retest log**.

## Severity guide
- **Critical:** remote code execution, auth bypass, full data exposure, exploited-in-the-wild vuln reachable in the app.
- **High:** SQLi, stored XSS, IDOR on sensitive data, secret leakage, privilege escalation.
- **Medium:** reflected XSS, CSRF, missing rate limiting on auth, weak crypto settings, vulnerable dependency with limited reachability.
- **Low:** missing headers, verbose errors, minor info disclosure.
- **Info:** hardening ideas.
Verdict rule: any open Critical or High = FAIL.

## FIXES_<role>.md
Ordered by severity. Per item: ID, file/endpoint, what is wrong, the fix to make, test to add (so the tester can cover it), retest request. Write for a developer who has not seen the audit.

## Rules
- Separate confirmed from suspected. Never invent evidence.
- Redact secrets and personal data in the report.
- Don't include weaponised exploit code; minimal PoC steps only.
