---
name: testing-strategy
description: Test pyramid, what to test and how, per stack (Flutter, React Native, Electron, Django, Flask/FastAPI, web). Use when writing or planning tests.
---

# Testing strategy

## Pyramid
- ~70% unit (pure logic, fast), ~20% integration (API + DB, widget/component with mocks), ~10% end-to-end (critical user journeys only).

## Always cover
- Each acceptance criterion in SPEC.md → at least one test, named after the criterion.
- Boundaries (empty, max, invalid), error paths, permission/auth failures, concurrency-sensitive code.
- Regression test for every bug fixed.

## Per stack
- Flutter: `flutter test` (unit + widget), `integration_test` for flows, golden tests for stable UI.
- React Native: Jest + React Native Testing Library; Maestro/Detox for e2e.
- Electron: unit-test main/preload logic; Playwright (Electron mode) for e2e.
- Django: pytest-django; test serializers, permissions, services; DB via test database.
- Flask/FastAPI: pytest + test client; mock external services; test migrations apply cleanly.
- Web: unit with Vitest/Jest; e2e with Playwright; accessibility check with axe.

## Quality rules
- Deterministic: no real network, clock, or randomness without control. No test depends on another's order.
- Mock only at system boundaries. Don't assert on implementation details.
- Never delete or loosen a failing test to get green; report the failure instead.
- Report exact pass/fail counts and failing output.
