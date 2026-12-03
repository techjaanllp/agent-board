# dev-team plugin

An agent development team for Claude Code: role agents, stack and security skills, and end-to-end workflows.

## Contents

**Agents (8):** planner, architect, developer, tester, reviewer, security, docs-writer, release-engineer.

**Workflows:**
- `build-app`: full build (plan, design, build, test, review, security, docs, release prep) with approval gates and an agent summary (tasks, tokens, tool calls, time).
- `update-app`: bug fixes and small changes (triage, reproduce, fix, test, review, optional security and docs).
- `setup-git-repo`: bare Git repo on the external SSD at `D:\GitRepos` linked as `origin` (script `init-repo.ps1`).

**Stack skills:** flutter, react-native-expo, electron, django, flask-fastapi, web-html-css-js.

**Shared skills:** api-contract-design, testing-strategy, code-review-checklist, accessibility-and-i18n, git-and-ci-conventions, app-store-release, seo.

**Security skills:** security-checklist, sast-dependency-scanning, vulnerability-research, pentest-local, security-report.

`skills/build-app/PROJECT_CLAUDE_TEMPLATE.md` is the per-project `CLAUDE.md` template.

## Install

In Claude Code:

```
/plugin marketplace add C:/Users/NOBLE/claude-plugins/techjaan-plugins
/plugin install dev-team@techjaan-plugins
```

Start a new session afterwards. Plugin skills and agents are namespaced with the plugin name, for example `/dev-team:build-app` and `/dev-team:update-app`.

## Machine-specific parts

- `sast-dependency-scanning` lists tool locations on this Windows machine (`%USERPROFILE%\security-tools`, WinGet links, Docker inside WSL Ubuntu). On another machine, install the tools and update those paths.
- `setup-git-repo` uses `D:\GitRepos` and PowerShell.

## Updating

Edit files in this folder, bump `version` in `.claude-plugin/plugin.json` (and in the marketplace entry), then update the plugin in Claude Code.
