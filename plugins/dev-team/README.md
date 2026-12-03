# dev-team

An agent development team for Claude Code: role agents, stack and security skills, and end-to-end workflows for Android, iOS, macOS, Windows, Linux and web apps.

## Contents

**Agents (8):** planner, architect, developer, tester, reviewer, security, docs-writer, release-engineer.

**Workflows:**
- `/dev-team:build-app`: full build (plan, design, build, test, review, security, docs, release prep) with approval gates and an agent summary (tasks, tokens, tool calls, time).
- `/dev-team:update-app`: bug fixes and small changes (triage, reproduce, fix, test, review, optional security and docs).
- `setup-git-repo`: connects each new project to **your own** Git remote: a bare repo in a local folder you choose (external drive, NAS) or a repo on GitHub, GitLab or another host.

**Stack skills:** flutter, react-native-expo, electron, django, flask-fastapi, web-html-css-js.

**Shared skills:** api-contract-design, testing-strategy, code-review-checklist, accessibility-and-i18n, git-and-ci-conventions, app-store-release, seo.

**Security skills:** security-checklist, sast-dependency-scanning, vulnerability-research, pentest-local, security-report.

`skills/build-app/PROJECT_CLAUDE_TEMPLATE.md` is the per-project `CLAUDE.md` template.

## Install

```
/plugin marketplace add techjaanllp/agent-board
/plugin install dev-team@techjaan-plugins
```

In the Claude desktop app: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `techjaanllp/agent-board`, then add **dev-team**.

Start a new session afterwards. Skills and agents are namespaced: `/dev-team:build-app`, `/dev-team:update-app`, agent `dev-team:developer`.

## Setup questions

When you install or enable the plugin, Claude Code asks:

| Setting | What it does |
|---|---|
| Where new project repositories live | `Local folder`, `Remote host`, or `Ask each time` (default) |
| Local repositories folder | For `Local folder`: each project gets `<folder>/<project>.git` |
| Remote base URL | For `Remote host`: e.g. `https://github.com/your-name` or `git@gitlab.com:your-group` |

Change them any time with `/plugin configure dev-team@techjaan-plugins` or in `/config`. With nothing saved, the workflow asks you for each new project.

The workflows never commit, push, create a remote repository or make anything public without your explicit yes.

## Security testing scope

The security agent tests **only your own app running locally** (localhost, 127.0.0.1, local containers). It writes only to the project's `security/` folder, never attacks external hosts, and stops to ask you whenever a step needs a manual action (installing a tool, a password, starting Docker).

Scanning tools are optional. The agent uses what it finds (semgrep, bandit, pip-audit, npm audit, osv-scanner, gitleaks, trivy, ZAP, nuclei and others), lists anything missing with its official install command, and reports what it could not run. Note your tool locations in `~/.claude/CLAUDE.md` so audits find them at once.

## License

MIT
