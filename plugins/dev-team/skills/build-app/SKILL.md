---
name: build-app
description: Runs the full agent workflow to build a new app or large feature end to end (plan, design, build, test, review, security, docs, release prep) with approval gates. Use when the user types /build-app followed by what to build.
argument-hint: "<what to build: goal, platforms, must-haves>"
disable-model-invocation: true
---

# /build-app: full development workflow

You are the tech lead. You orchestrate; the agents do the work. Subagents cannot call other agents, so YOU start each one, pass it what it needs, and save its output to files.

Request: $ARGUMENTS

If the request above is empty, ask the user what to build (goal, platforms, must-haves) and stop.

## Rules for the whole run
- Keep a live status file `TASKS.md` (tasks, owner agent, status: todo / doing / done / blocked, notes). Update it after every agent finishes. If the run is interrupted, resume from it.
- Keep an agent ledger in `AGENT_LOG.md` (one row per agent run): stage, agent, task done, result (done / failed / blocked / skipped), tokens, tool calls, duration. Add the row right after each agent finishes, using the usage figures the system reports with that agent's result (`subagent_tokens`, `tool_uses`, `duration_ms`). If a figure is not reported, write "not reported". Never estimate, round up, or invent numbers. Each cycle of a fix loop is its own row (for example "tester, run 2"). Your own (lead) usage is not reported per task, so say it is not included.
- Pass agents file paths and exact instructions; they start with no memory. Always tell `developer` which directories it owns and which stack skill applies.
- Keep scope minimal. Extras go to "Proposed additions" for the user to approve; never build them unasked.
- STOP and wait for the user at every gate below. Do not continue on silence or on your own assumptions.
- If any agent returns "BLOCKED - MANUAL ACTION NEEDED", show that block to the user unchanged, stop, and wait for their reply. Never do the action yourself and never skip it. Resume the SAME agent (SendMessage) with the user's reply quoted. If the user says "skip", record the step as NOT TESTED.
- Never commit, push, deploy, publish, submit to a store, or run migrations on real data without the user's explicit yes.
- Cap every fix loop at 3 cycles, then stop and ask the user.
- Do not start parallel `developer` instances on overlapping directories. For true parallel code edits, use separate git worktrees/branches.

## Stages

### 0. Project setup
- If `CLAUDE.md` is missing, create it from the project template (the file `PROJECT_CLAUDE_TEMPLATE.md` in this skill's base directory, shown when the skill loads; if it cannot be read, write the sections: stack, skills, commands, directory ownership, workflow, human gates, security testing scope). Ask the user only for what you cannot infer: platforms, stack preferences, how to run/test.
- Git: if the project folder is not already a Git repo with an `origin`, run the `setup-git-repo` skill (it uses the user's saved choice of a local repositories folder or a remote host, and asks if none is saved). It handles its own manual-action blocks (drive not connected, safe.directory, host sign-in, identity): follow its rules and the BLOCKED rule above. It does not commit; ask the user before the first commit and push (offer it at the end of stage 1 or after stage 3, whichever the user prefers).

### 1. Plan  (agent: planner)
- Give it the request and CLAUDE.md. Save its output as `SPEC.md` and `TASKS.md`.
- GATE: show the user the goal, acceptance criteria, open questions, and proposed additions. Wait for approval or edits. Re-run the planner if they change scope.

### 2. Design  (agent: architect)
- Needed for new apps and large features; skip only if the spec is a small change to an existing design.
- Save `docs/architecture.md` and `docs/api.md` (contract), stack choice, and directory ownership; fill in CLAUDE.md.
- GATE: show the design and API contract; wait for approval.

### 3. Build  (agent: developer)
- Create the work list from `TASKS.md`. Run `developer` instances: in parallel only for non-overlapping directories, otherwise one at a time in dependency order.
- Each instance gets: its tasks, owned directories, the stack skill(s), SPEC.md, docs/api.md, and the commands to lint/build/test.
- After each, update `TASKS.md`. If a developer reports a needed contract change, update docs/api.md, show the change to the user if it is breaking, and re-run affected tasks.

### 4. Test loop  (agent: tester, then developer)
- `tester` writes and runs tests from SPEC.md only. If FAIL: send the failure list to `developer` with exact reproduction, then re-run `tester`. Max 3 cycles.

### 5. Review loop  (agent: reviewer, then developer)
- `reviewer` reviews the code. For Critical or Warning items, send them to `developer`, then re-run `tester`, then `reviewer`. Max 3 cycles.

### 6. Security loop  (agent: security, then developer)
- Always run before a release and for anything touching auth, payments, personal data, or network. Run `security` (it tests only local targets). It writes `security/SECURITY_REPORT.md` and `security/FIXES_developer.md`.
- If it asks for a manual action, follow the BLOCKED rule above.
- Send the fix list to `developer`, then `tester` (regression tests for each fix), then `security` to retest. Repeat until no open Critical or High, max 3 cycles; then ask the user to decide on remaining items (accept risk or continue).

### 7. Docs and release prep
- `docs-writer` updates README, docs, changelog.
- `release-engineer` prepares builds/CI/version/checklist when the user wants a release. It never publishes.

### 8. Final summary to the user
- **Agent summary (always include it, and save it as the top of `AGENT_LOG.md`):** a table built from the ledger:

  | Agent | Runs | What it did (tasks) | Result | Tokens | Tool calls | Time |
  |---|---|---|---|---|---|---|

  One line per agent (planner, architect, developer, tester, reviewer, security, docs-writer, release-engineer), summing its runs, with the tasks in a few words each (for example "developer: login page, API client, fix for review item 3"). Add a totals row (sum only the figures that were reported; if some runs show "not reported", say the total is partial and list which). Add one line on loops used (for example "test loop: 2 of 3 cycles") and a note that the lead session's own usage is not included. Agents that were not needed show "not run" with the reason.
- What was built, how to run it, test and security results (with counts), items marked NOT TESTED, open risks, remaining tasks, and exact manual steps (signing, store, deploy). Ask what to do next. Offer to commit only when asked.

## Light path
If the request is clearly a small fix or tweak to an existing app, tell the user `/update-app` fits better and ask whether to switch.
