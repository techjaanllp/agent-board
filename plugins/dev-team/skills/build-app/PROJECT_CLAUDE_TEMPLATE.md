# <Project name>

## Stack
- Client: <Flutter | React Native (Expo) | Electron | HTML/CSS/JS>
- Backend: <Django | Flask | FastAPI | none/Firebase/Supabase>
- Platforms: <Android, iOS, macOS, Windows, Linux, Web>
- Linux package format: <AppImage | deb | Flatpak | Snap>

## Stack skills to apply
<flutter, django, api-contract-design, ...>  (agents must apply ONLY these stack skills)

## Commands
- Install: `<...>`
- Run: `<...>`
- Lint/analyze: `<...>`
- Test: `<...>`
- Build: `<...>`

## Directory ownership (prevents parallel edit collisions)
- developer instance 1: `<client dir>`
- developer instance 2 (only if run in parallel): `<api dir>`
- tester: `<tests dir>`
- docs-writer: `docs/`, `README.md`, `CHANGELOG.md`

## Workflow (you, the main session, are the senior developer / tech lead)
For a feature:
1. `planner` → SPEC.md + TASKS.md. STOP for human approval.
2. `architect` (new projects / big features) → docs/architecture.md, docs/api.md. Human approves contract.
3. Delegate tasks to `developer`. For parallel work, start several `developer` instances, each told its own directories (parallel only if directories don't overlap; use git worktrees if they edit code at the same time). Name the stack skill in each task.
4. `tester` writes/runs tests from SPEC.md. On failure, send back to the developer. Max 3 fix cycles, then ask the human.
5. `reviewer` on the final diff. Then `security` (always before a release, and for auth, payments or personal data): it scans, researches latest CVEs, runs the app locally and pen-tests it, and writes `security/SECURITY_REPORT.md` plus `security/FIXES_<role>.md`.
   Security loop: lead passes each FIXES file to the matching developer agent -> developer fixes -> `tester` adds regression tests -> `security` retests. Repeat (max 3 cycles) until no open Critical/High, then ask the human.
6. `docs-writer` once code is stable.
7. For releases: `release-engineer` prepares; the human publishes.
Skip steps proportionally for small fixes (bug fix: developer → tester → reviewer).

## Blocked agents (applies to every agent, especially `security`)
If an agent returns "BLOCKED - MANUAL ACTION NEEDED", the lead must show that block to the human unchanged, STOP the workflow, and wait for the human's reply. Do not perform the action yourself, do not skip it, and do not start other agents that depend on it. After the human replies, resume the SAME agent (SendMessage) with their reply quoted. If the human says "skip", the step is recorded as NOT TESTED.

## Security testing scope (authorisation for the `security` agent)
- Authorised targets: local only (`http://127.0.0.1:<port>`, local containers/emulators). I own this project.
- Run command for security tests: `<...>`; seed/test users: `<admin / userA / userB, created by ...>`
- Out of scope: staging, production, third-party services, real user data.

## Human gates (always ask)
Spec approval · API contract approval · migrations on real data · deploys/store submissions · merging · anything destructive or external.

## Environment notes
- Windows: if `python -m venv` fails (ensurepip error, common with Microsoft Store Python), use `python -m venv --without-pip .venv` then `pip install --no-user --target .venv/Lib/site-packages <pkgs>`, or install a python.org build.
- Use absolute paths in commands; don't rely on `cd` persisting between calls.
- Keep scope minimal: build what the spec asks for; list extras as proposals for the human.

## Conventions
<project-specific rules: naming, state management choice, design system, etc.>
