---
name: sast-dependency-scanning
description: Static analysis, secret scanning and dependency/CVE scanning tools and commands per stack (Python, Node/React Native/Electron, Flutter/Dart, containers). Use when auditing a codebase for known vulnerabilities.
---

# Static analysis and dependency scanning

Run read-only. Record tool version, command and output summary in the report. If a tool is not installed, say so and fall back to manual review; suggest the install command but do not install system-wide without the human's OK.

## Tools by purpose
| Purpose | Tool | Command |
|---|---|---|
| Multi-language SAST | Semgrep | `semgrep scan --config auto --metrics off .` |
| Python SAST | Bandit | `bandit -r app -ll` |
| Python deps | pip-audit | `pip-audit -r requirements.txt` |
| Node deps | npm audit | `npm audit --omit=dev` (also `--production` variants) |
| Any lockfile | OSV-Scanner | `osv-scanner scan -r .` |
| Secrets | Gitleaks / TruffleHog | `gitleaks detect --no-git -s .` |
| Containers/IaC | Trivy | `trivy fs .` and `trivy image <img>` |
| Dart/Flutter | pub | `dart pub outdated`, `dart pub deps`, check advisories for each package |
| Django config | Django | `python manage.py check --deploy` |
| Electron | electronegativity | `npx @doyensec/electronegativity -i .` |
| Mobile static | MobSF (local) | upload build to a local MobSF instance only |

## Finding the tools on this machine
Tools may be installed in different ways on each machine (system packages, `pip --user`, `pipx`, Homebrew, winget, a portable folder). Before scanning:
1. Check the project's `CLAUDE.md` and the user's `~/.claude/CLAUDE.md` for a "security tools" note with install locations; if one exists, use those paths.
2. Otherwise look on PATH (`command -v <tool>` in Bash, `Get-Command <tool>` in PowerShell). Python tools installed with `pip --user` often are not on PATH: try `python -m bandit`, `python -m pip_audit`, `python -m semgrep`.
3. A missing tool is a manual action, not a reason to stop: list every missing tool with its official install command in ONE block at the start, ask the user, and continue with the tools you have. Never install system-wide yourself. Report what was not run.
4. Suggest the user records the locations in `~/.claude/CLAUDE.md` so later audits find them at once.

## Tool notes (local targets only)
- **semgrep**: always pass `--metrics off`.
- **osv-scanner, gitleaks, trivy**: as in the table above.
- **nmap**: scan `127.0.0.1` only.
- **nuclei**: first run downloads templates. Local targets and safe tags only, e.g. `-tags exposure,misconfig,cve -severity medium,high,critical`.
- **sqlmap**: always `--batch` (it prompts otherwise), local URLs only, `--level 2 --risk 1`.
- **OWASP ZAP** (needs Java 17+): headless scan of a LOCAL target: `zap.sh` / `zap.bat -cmd -quickurl http://127.0.0.1:<port> -quickprogress -quickout <abs path>/security/zap-report.html`.
- **ffuf**: low rate, small wordlist you write in `security/` (no big downloads without asking): `ffuf -u http://127.0.0.1:<port>/FUZZ -w <wordlist> -rate 20 -mc 200,204,301,302,401,403`.
- **hadolint**: `hadolint Dockerfile`.
- **syft**: SBOM, `syft dir:. -o cyclonedx-json=security/sbom.json`.
- **checkov**: IaC/Dockerfile/CI config, `checkov -d . --quiet` (or `python -m checkov.main`).
- **njsscan**: Node/JS static scan, `njsscan .`.
- **jwt_tool**: JWT tampering against the LOCAL app only, with test tokens you created: `python jwt_tool.py <jwt> -t http://127.0.0.1:<port>/... -M pb`.
- **mitmproxy**: `mitmdump -p 8081 -w security/evidence/flows.mitm` between a local client and local backend; trust its CA only on a test device or profile.
- **Playwright**: scripted browser tests (logged-in flows, DOM XSS, CSRF). Write scripts in `security/`; local URLs only.
- **sslyze / testssl.sh**: TLS checks once the local app serves HTTPS, e.g. `python -m sslyze 127.0.0.1:<tls-port>`.

## Docker (optional)
Docker may be Docker Desktop, Docker Engine on Linux/macOS, or Docker Engine inside WSL on Windows (then call it as `wsl -d <distro> -- docker ...`; the project or user `CLAUDE.md` should say which). Check `docker info` first with a ~60 second limit; if it does not answer, skip container steps and say so. Never start, reconfigure or reinstall Docker or WSL yourself. Use containers only for disposable local test targets and `trivy image` scans, and bind published ports to 127.0.0.1 (`-p 127.0.0.1:8080:8080`).
- **MobSF** (mobile static analysis): `docker run -d --name mobsf --rm -p 127.0.0.1:8000:8000 opensecurity/mobile-security-framework-mobsf:latest`, then upload your OWN APK/IPA/source zip at `http://127.0.0.1:8000`; `docker stop mobsf` when done. If Docker is unavailable, skip mobile binary analysis and say so.

## Manual review hot-spots
- Auth/session code, permission checks on every route, object ownership.
- String-built SQL/shell/HTML, `eval`/`exec`, unsafe deserialisation (`pickle`, `yaml.load`), path joins from user input.
- Crypto: homemade crypto, MD5/SHA1 for passwords, static IVs/keys, `verify=False`.
- Config: DEBUG on, permissive CORS, default secrets, exposed admin/docs endpoints, verbose errors.
- Client apps: secrets in bundle, cleartext traffic allowed, exported Android components, missing ATS on iOS, Electron `nodeIntegration`, unsafe `webview`/`openExternal`.

## Triage
Confirm each automated hit before reporting (read the code path, check reachability). Mark false positives. Report: tool, rule ID, file:line, reachable? (yes/no/unknown).
