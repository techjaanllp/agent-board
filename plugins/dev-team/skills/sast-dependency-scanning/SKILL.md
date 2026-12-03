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

## Windows note (this machine)
bandit, pip-audit and semgrep were installed with `pip install --user` and their `.exe` files are NOT on PATH. Call them as modules: `python -m bandit -r app`, `python -m pip_audit -r requirements.txt`, `python -m semgrep scan --config p/python --metrics off .` (prints a harmless deprecation notice), or prepend the user Scripts folder (`%LOCALAPPDATA%\Packages\PythonSoftwareFoundation.Python.3.9_*\LocalCache\local-packages\Python39\Scripts`) to PATH for the command. Always pass `--metrics off` to semgrep.

## Other installed tools on this machine (Windows)
- `osv-scanner`, `gitleaks`, `trivy`: installed with winget; on PATH in NEW shells (WinGet Links folder). If a command is not found, use `%LOCALAPPDATA%\Microsoft\WinGet\Links\<tool>.exe`.
- `nmap` 7.80: `C:\Program Files (x86)\Nmap\nmap.exe` (scan 127.0.0.1 only).
- `nuclei` v3.11.1: `%USERPROFILE%\security-tools\nuclei\nuclei.exe` (not on PATH). First run downloads templates; use only against local targets and safe tags, e.g. `-tags exposure,misconfig,cve -severity medium,high,critical`.
- `sqlmap` 1.10.11: `%LOCALAPPDATA%\Packages\PythonSoftwareFoundation.Python.3.9_*\LocalCache\local-packages\Python39\Scripts\sqlmap.exe`. Always pass `--batch` (it prompts otherwise), local URLs only, `--level 2 --risk 1`.
- OWASP ZAP 2.17.0 (portable, needs Java 17, already present): `%USERPROFILE%\security-tools\zap\ZAP_2.17.0\zap.bat`. Headless scan of a LOCAL target only: `zap.bat -cmd -quickurl http://127.0.0.1:<port> -quickprogress -quickout <abs path>\security\zap-report.html`. Do not use `zap-baseline.py` (Docker-only). Run from the ZAP folder; ZAP writes its data to `%USERPROFILE%\ZAP`.
- Docker Engine 29.9.3 runs INSIDE WSL (Ubuntu); Docker Desktop is not installed, so there is no Windows `docker` command. Call it as `wsl -d Ubuntu -- docker <args>` (from Bash or PowerShell). Check `wsl -d Ubuntu -- docker info` first, with a timeout: if WSL does not answer within ~60 seconds or the daemon is down, skip container steps and say so in the report; never start, reconfigure or reinstall WSL/Docker yourself. Avoid `{{ }}` format strings through `wsl` (quoting breaks); pipe through `grep` inside `bash -c "..."` instead. Published ports on 127.0.0.1 inside WSL are reachable from Windows at `localhost`. Use containers only for disposable local test targets and `trivy image` scans; bind published ports to 127.0.0.1 (`-p 127.0.0.1:8080:8080`).

## Additional tools (installed under `%USERPROFILE%\security-tools`, local targets only)
Set `T=/c/Users/NOBLE/security-tools` in Bash. Python tools live in isolated folders, so run them with `PYTHONPATH`.
- **ffuf 2.3.0** (winget, `ffuf` in WinGet Links): path/param discovery, low rate. `ffuf -u http://127.0.0.1:<port>/FUZZ -w <wordlist> -rate 20 -mc 200,204,301,302,401,403`. Wordlist: a small list you write in `security/` (no big downloads without asking).
- **hadolint 2.15.1** (winget): Dockerfile lint. `hadolint Dockerfile`.
- **syft 1.55.0** (winget): SBOM. `syft dir:. -o cyclonedx-json=security/sbom.json`.
- **checkov 3.4.3**: IaC/Dockerfile/CI config scan. `PYTHONPATH=$T/py/checkov python -m checkov.main -d . --quiet`.
- **njsscan 0.4.3**: Node/JS static security scan. `PYTHONPATH=$T/py/njsscan python -m njsscan .`.
- **jwt_tool**: JWT tampering tests against the LOCAL app only. `PYTHONPATH=$T/py/jwt_tool python $T/jwt_tool/jwt_tool.py <jwt> -t http://127.0.0.1:<port>/... -M pb` (playbook scan). Use test tokens you created.
- **mitmproxy 12.3.1** (installed under `C:\Program Files\mitmproxy\bin`): `mitmdump -p 8081 -w security/evidence/flows.mitm` as a proxy between a local client and local backend; client must trust its CA only on a test device/profile.
- **Playwright 1.65.1 + Chromium 159** (`%USERPROFILE%\security-tools\playwright`, Node): scripted browser tests for logged-in flows, DOM XSS, CSRF. Write scripts in `security/` and run them with `node` from that folder (`require('playwright')` needs `NODE_PATH=$T/playwright/node_modules`). Local URLs only.
- **sslyze** (replacement for testssl.sh, which needs `hexdump` and does not run in Git Bash): `PYTHONPATH=$T/py/sslyze python -m sslyze 127.0.0.1:<tls-port>`. Only useful once the local app serves HTTPS. testssl.sh clone is at `$T/testssl`; run it via Docker (`drwetter/testssl.sh`) if needed.
- **MobSF** (Docker image `opensecurity/mobile-security-framework-mobsf:latest`, inside WSL): local-only use: `wsl -d Ubuntu -- docker run -d --name mobsf --rm -p 127.0.0.1:8000:8000 opensecurity/mobile-security-framework-mobsf:latest`, UI/API at `http://127.0.0.1:8000`, then upload your OWN APK/IPA/source zip. Stop it when done: `wsl -d Ubuntu -- docker stop mobsf`. Default login is printed in the container docs; never expose the port beyond 127.0.0.1. If Docker is unavailable, skip mobile binary analysis and say so.

## Manual review hot-spots
- Auth/session code, permission checks on every route, object ownership.
- String-built SQL/shell/HTML, `eval`/`exec`, unsafe deserialisation (`pickle`, `yaml.load`), path joins from user input.
- Crypto: homemade crypto, MD5/SHA1 for passwords, static IVs/keys, `verify=False`.
- Config: DEBUG on, permissive CORS, default secrets, exposed admin/docs endpoints, verbose errors.
- Client apps: secrets in bundle, cleartext traffic allowed, exported Android components, missing ATS on iOS, Electron `nodeIntegration`, unsafe `webview`/`openExternal`.

## Triage
Confirm each automated hit before reporting (read the code path, check reachability). Mark false positives. Report: tool, rule ID, file:line, reachable? (yes/no/unknown).
