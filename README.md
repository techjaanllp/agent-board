# techjaan-plugins

Claude Code plugins for app developers.

| Plugin | What it does |
|---|---|
| [dev-team](plugins/dev-team) | An agent dev team (planner, architect, developer, tester, reviewer, security, docs-writer, release-engineer) with stack and security skills and the `/dev-team:build-app` and `/dev-team:update-app` workflows. |
| [agent-board](plugins/agent-board) | A live, animated pane beside the chat showing which agent runs, its stage, what it is doing, tokens and loops, with a face per agent. |

## Install

```
/plugin marketplace add techjaanllp/agent-board
/plugin install dev-team@techjaan-plugins
/plugin install agent-board@techjaan-plugins
```

In the Claude desktop app: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `techjaanllp/agent-board`, then add each plugin.

## License

MIT
