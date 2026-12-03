---
name: setup-git-repo
description: Creates the Git repository for a new project on the external SSD (bare repo in D:\GitRepos) and links the project folder to it as origin, with a .gitignore. Use at the start of every new project, when the user asks to set up git or a repo, or when /build-app reaches project setup.
argument-hint: "[project name] (defaults to the project folder name)"
---

# Set up the SSD Git repository for a project

Remote storage is the external SSD at `D:\GitRepos` (no GitHub). Each project gets a bare repo `D:\GitRepos\<project-name>.git`, and the project folder gets `origin` pointing to it. The work happens in the project folder on the PC; the SSD is the remote/backup.

Project name (optional): $ARGUMENTS

## Do this

1. Work from the project folder (the directory you are building in). Do not run this inside `D:\GitRepos` or inside another project's repo.
2. Run `init-repo.ps1` from this skill's base directory (shown when the skill loads; it is inside the installed plugin). The script is idempotent (safe to repeat) and never overwrites an existing .gitignore, remote, or repo:

   ```
   powershell -NoProfile -ExecutionPolicy Bypass -File "<this skill's base directory>\init-repo.ps1" -ProjectPath "<project folder>" [-Name "<name>"]
   ```
   Defaults: `-RepoRoot D:\GitRepos`, name = project folder name made lowercase with unsafe characters replaced by `-`.
3. Read the `STATUS:` line in the output and act:

| STATUS | Meaning | What to do |
|---|---|---|
| `OK` | Done | Report the repo path and remote to the user. |
| `BLOCKED_NO_DRIVE` | SSD (D:) not found | Manual action: ask the user to connect the SSD and reply; wait. If the user says skip, continue the project without a remote and record "no SSD remote yet". |
| `BLOCKED_SAFE_DIRECTORY` | Git refuses the repo on the SSD for ownership reasons (common on exFAT) | Manual action: show the exact `git config --global --add safe.directory ...` command from the output and ask the user to run it (or to approve you running it), then wait and re-run. |
| `BLOCKED_NO_IDENTITY` | Git has no user name/email (only with `-InitialCommit`) | Manual action: ask the user for the name/email they want in commits; never invent them. Wait, then set them with their values and re-run. |
| `CONFLICT` | `origin` already points elsewhere | Do not change it. Tell the user and ask what to do. |
| `ERROR` | Something else failed | Show the message; do not retry blindly. |

4. **Initial commit:** the script does NOT commit by default. Offer it once: "Create the first commit and push to the SSD?" Only after the user says yes, re-run with `-InitialCommit`. Before that, glance at `git status` for files that should not be committed (secrets, `.env`, build output, large binaries) and tell the user.
5. Add the line `Git remote: D:/GitRepos/<name>.git (SSD)` to the project's `CLAUDE.md` if it exists.

## Rules
- Never change global Git settings (identity, safe.directory) without the user's approval; show the command and ask.
- Never force-push, delete the SSD repo, or use a different location than `D:\GitRepos` unless the user asks.
- Never commit or push without the user's yes. Later commits/pushes follow the same rule.
- Never put secrets in commits. The generated `.gitignore` excludes `.env*`, keys and `security/evidence/`; check before the first commit.
- If the project name collides with an existing bare repo that belongs to another project, the script reuses it: confirm with the user that this is intended (list `D:\GitRepos` to check) before pushing.

## Restoring from the SSD later
On any computer with the SSD connected: `git clone D:/GitRepos/<name>.git`. If the drive letter changes: `git remote set-url origin <new path>`.
