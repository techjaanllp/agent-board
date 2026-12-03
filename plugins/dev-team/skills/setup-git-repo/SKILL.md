---
name: setup-git-repo
description: Connects a new project to the user's own Git remote - either a bare repo in a local folder they chose (an external drive, a NAS, a synced folder) or a repo on a host such as GitHub or GitLab - and adds a safe .gitignore. Use at the start of every new project, when the user asks to set up git or a repo, or when /build-app or /update-app reaches project setup.
argument-hint: "[project name] (defaults to the project folder name)"
---

# Set up the project's Git repository

Project name (optional): $ARGUMENTS

## 1. Read the user's setup choice

The plugin asks these when it is installed or enabled; the user changes them with `/plugin configure dev-team@<marketplace>` or in `/config`:

- Where repos live: `${user_config.git_remote_mode}`
- Local repositories folder: `${user_config.local_repo_root}`
- Remote base URL: `${user_config.remote_url_base}`

A value that is empty, or still shows `${user_config...}` literally, is **not set**.

- Mode `Local folder` with a folder set → go to **Local folder**.
- Mode `Remote host` with a base URL set → go to **Remote host**.
- Anything else (mode `Ask each time`, or the mode's value is missing) → ask the user in ONE message and wait:
  > Where should this project's Git repository live?
  > 1. **Your own remote** (GitHub, GitLab, Bitbucket, a company server) - give the account/group URL, e.g. `https://github.com/your-name`, or the full URL of an empty repo you already created.
  > 2. **A local folder** (external drive, NAS, synced folder) - give the folder path, e.g. `D:\GitRepos` or `~/GitRepos`.
  > 3. **No remote for now** - Git only in the project folder.
  >
  > Tip: save your answer with `/plugin configure dev-team@<marketplace>` so I don't ask again.

  Never guess a location, and never fall back to a folder or account the user did not give you.

## 2. Common steps (every mode)

Work in the project folder (where you are building). Never run this inside the remotes folder or inside another project's repo.

1. Repository name: `$ARGUMENTS` if given, else the project folder name; lowercase it and replace anything outside `a-z 0-9 . _ -` with `-`.
2. If the folder is not a Git repo: `git init -b main`.
3. `.gitignore`: if missing, create it from `gitignore-template.txt` in this skill's base directory (`${CLAUDE_SKILL_DIR}`), adding the stack sections that apply (Node if `package.json`, Python if `requirements.txt`/`pyproject.toml`/`manage.py`, Flutter if `pubspec.yaml`). Never overwrite an existing `.gitignore`; suggest additions instead.
4. If `origin` already exists (`git remote get-url origin`): if it is the intended remote, say so and stop here; if it points elsewhere, **do not change it** - tell the user and ask.

## 3a. Local folder

Let `ROOT` be the folder the user gave, and `BARE` = `ROOT/<name>.git`.

1. If `ROOT`'s drive or mount is missing (an external drive not connected, a network share offline): **manual action** - ask the user to connect it and reply; wait. If they say skip, continue without a remote and note "no remote yet".
2. If `ROOT` does not exist, ask before creating it (it may be a typo).
3. If `BARE` exists: check it with `git -C "BARE" rev-parse --is-bare-repository`.
   - `true` → reuse it, but first confirm with the user that this repo belongs to this project (list `ROOT` to show them).
   - `dubious ownership` in the output (common on exFAT/FAT drives and network shares) → **manual action**: show `git config --global --add safe.directory "<BARE with forward slashes>"` and ask the user to run it, or to approve you running it; wait, then re-check.
   - anything else → stop: the path exists but is not a bare repo; ask for another name.
4. If `BARE` does not exist: `git init --bare -b main "BARE"`.
5. `git remote add origin "<BARE with forward slashes>"`, then re-run the ownership check through `git -C` (as in step 3).
6. Add `Git remote: <BARE> (local folder)` to the project's `CLAUDE.md` if it exists.

## 3b. Remote host

1. Work out the repo URL: if the user gave a full repo URL, use it; otherwise `<remote_url_base>/<name>.git` (keep the base's style: `https://...` or `git@host:owner`).
2. The repo must exist on the host. Check with `git ls-remote <url>`:
   - works → go on.
   - not found → the repo needs creating. If the host's CLI is installed and signed in (`gh auth status` for GitHub, `glab auth status` for GitLab), **ask** "Create a **private** repo `<owner>/<name>` on <host>?" and create it only after a clear yes (e.g. `gh repo create <owner>/<name> --private`). Otherwise ask the user to create an **empty** repo (no README or licence, so the first push does not conflict) and reply.
   - authentication fails or a prompt appears → **manual action**: ask the user to sign in to the host (for example `gh auth login`, or an SSH key / credential manager) and reply. Never ask for, type or store a password or token.
3. `git remote add origin <url>`.
4. Add `Git remote: <url>` to the project's `CLAUDE.md` if it exists.

## 4. First commit and push

This skill never commits or pushes on its own. Offer once: "Create the first commit and push to `<remote>`?" Only after a yes:
1. If `git config user.name` or `user.email` is empty: **manual action** - ask the user for the name and email they want in commits; never invent them.
2. Look at `git status` first and point out anything that should not be committed (secrets, `.env`, keys, build output, large binaries).
3. `git add -A`, `git commit -m "Initial commit"`, `git push -u origin main`.

## Rules
- Never change global Git settings (identity, `safe.directory`, credential helpers) without the user's approval: show the command and ask.
- Never force-push, delete or rewrite a remote repo, or make a repo public, unless the user explicitly asks.
- Never commit or push without the user's yes. Later commits and pushes follow the same rule.
- Never put secrets in commits; the template ignores `.env*`, keys and `security/evidence/`.
- Manual actions use the workflow's BLOCKED format: say exactly what the user must do, then wait for their reply.

## Restoring later
- Local folder: `git clone <ROOT>/<name>.git`. If the drive letter or mount path changes: `git remote set-url origin <new path>`.
- Remote host: `git clone <url>`.
