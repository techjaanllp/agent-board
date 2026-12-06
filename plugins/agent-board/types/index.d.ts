export type RunStatus = 'running' | 'done' | 'failed' | 'stopped'

/** One run of one agent (a fix-loop cycle is its own run). */
export type AgentRun = {
  /** The agent loop id from agent.spawn. */
  id: string
  /** The Agent tool call that started it (its final token count arrives there). */
  callId: string
  /** Agent type without the plugin prefix, e.g. "developer". */
  type: string
  /** Workflow stage, e.g. "Build"; "Other" for agents outside the dev team. */
  stage: string
  /** The short task description the lead gave. */
  task: string
  /** 1 for the first run of this agent type, 2 for the second, ... */
  run: number
  status: RunStatus
  /** Short "what it is doing now" text shown in the bubble. */
  bubble: string
  /** Tokens as the engine reports them for this agent. */
  tokens: number
  /** Tool calls the agent has made. */
  tools: number
  startedAt: number
  endedAt: number | null
}

/** The lead session's own work, shown as a "Tech lead" card while no agent runs. */
export type LeadState = {
  /** True from the start of a main-loop turn until it ends. */
  busy: boolean
  /** Short "what it is doing now" text. */
  bubble: string
  /** Tool calls the lead has made this turn. */
  tools: number
  startedAt: number
}

declare module 'claude-code' {
  interface PluginState {
    'agent-board': {
      runs: Shaped<AgentRun[]>
      frame: number
      /** True while the pane is on screen; the button above the prompt hides then. */
      paneOpen: boolean
      lead: LeadState
    }
  }
}
