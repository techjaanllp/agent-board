---
name: git-and-ci-conventions
description: Git branching, commit message, PR and CI conventions, including worktrees for parallel agent work. Use when committing, branching, or configuring CI.
---

# Git and CI conventions

- Branches: `feature/<short-name>`, `fix/<short-name>`; never commit directly to main. Parallel agents editing code each use their own git worktree/branch.
- Commits: small and focused, imperative subject ≤ 72 chars (`Add login screen`), body explains why. Conventional prefixes optional (`feat:`, `fix:`, `docs:`).
- Never commit secrets, `.env`, build outputs, keystores or certificates. Maintain `.gitignore` and `.env.example`.
- Never force-push shared branches, rewrite published history, or skip hooks unless the human explicitly says so.
- PRs: describe what/why, link the spec/task, list test evidence, note risks and platform impact. Human approves merge.
- CI minimum: install → lint/analyze → test → build for each target platform (use macOS runners for iOS/macOS, Windows runners for Windows). Cache dependencies. Secrets via CI secret store only.
- Versioning: semantic versioning; changelog entry per release.
