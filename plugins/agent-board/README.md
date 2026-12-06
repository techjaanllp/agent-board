# agent-board

A live, animated pane beside the chat that shows your agent workflow while it runs. Built for the `dev-team` plugin's `/dev-team:build-app` and `/dev-team:update-app`, and it tracks any other subagent too.

- **Stage pipeline:** Plan, Design, Build, Test, Review, Security, Docs, Release. The running stage spins; finished stages get a check mark.
- **One card per running agent:** an illustrated face, the agent's name, run number (loop cycle), stage, task, a speech bubble with what it is doing right now, a progress bar, live tokens, tool calls and elapsed time.
- **Tech lead card:** while no agent is running but your main session is working (triage, reading code, planning), a "Tech lead" card shows what it is doing right now. It gives way to the agent cards when the first agent starts.
- **Faces:** each dev-team agent has its own character; any other agent is a robot. A working face bobs, blinks and talks, and stays still when the system's Reduce Motion setting is on. A finished face shows a ✓, ✗ or ■ badge. The terminal shows the same pane as text, without faces.
- **Finished list and totals:** each finished run with tokens, tools and time; total runs and tokens; loops (agents that ran more than once).

Open it any of these ways:
- **Button above the prompt:** click **Agent workflow**. The button shows only while the pane is closed.
- **Right-click menu (desktop app):** right-click in the chat and choose **Show agent workflow**.
- **Command:** type `/agent-board`.

It also opens by itself when the first agent starts. "Clear finished" empties the history.

## Install

```
/plugin marketplace add techjaanllp/agent-board
/plugin install agent-board@techjaan-plugins
```

In the Claude desktop app: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `techjaanllp/agent-board`, then add **agent-board**.

## Notes

Token figures come from Claude Code (the live count while an agent runs, the Agent tool's final total when it ends). The lead session's own usage is not included. The pane only displays information: it never blocks or changes an agent or a tool call.

## License

MIT
