---
name: code-review-checklist
description: Checklist for reviewing a code change for correctness, spec compliance, security basics, performance, tests and maintainability. Use when reviewing diffs.
---

# Code review checklist

1. **Spec**: does the change do what SPEC.md / the task says, no more, no less? Any acceptance criterion unmet?
2. **Correctness**: off-by-one, null/undefined, async/await mistakes, race conditions, wrong error handling, resource leaks, time zones.
3. **Contract**: matches docs/api.md; no silent breaking change; client handles all documented errors.
4. **Security basics**: input validation, authz on every endpoint, no secrets in code, no injection, safe storage, no sensitive data in logs.
5. **Tests**: new behavior covered; tests assert behavior, not implementation; none deleted or weakened.
6. **Performance**: N+1 queries, unbounded lists, work on UI thread, needless rebuilds/re-renders.
7. **Cross-platform**: platform-specific code isolated; permissions declared; behavior on Android/iOS/macOS/Windows/Linux considered where relevant.
8. **Maintainability**: naming, function size, duplication, dead code, comments explain why, no unrelated edits or leftover debug code.
9. **Operational**: migrations safe and reversible, config via env, docs/changelog updated.

Report findings as Critical / Warning / Suggestion with file:line and a concrete fix. Do not invent issues; say what you could not verify.
