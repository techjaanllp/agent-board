import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { AgentRun, LeadState, RunStatus } from '../types'
import { avatarSvg, displayName } from './avatars'
import type { FaceState } from './avatars'

const faceState = (s: RunStatus): FaceState => (s === 'running' ? 'working' : s)

const PANE = 'agent-board'
const TITLE = 'Agent workflow'

// Bump the shape tag when AgentRun's fields change: it declines what an older
// version stored, which outlives a reload.
const runs = atom({ plugin: 'agent-board', key: 'runs' } as const, [], { shape: 'runs-2' })
const frame = atom({ plugin: 'agent-board', key: 'frame' } as const, 0)
// Whether the pane is on screen: the button above the prompt shows only while it is not.
const paneOpen = atom({ plugin: 'agent-board', key: 'paneOpen' } as const, false)
// The lead session's own turn: shown as a "Tech lead" card while no agent runs.
const IDLE_LEAD: LeadState = { busy: false, bubble: '', tools: 0, startedAt: 0 }
const lead = atom({ plugin: 'agent-board', key: 'lead' } as const, IDLE_LEAD)

const STAGES = ['Plan', 'Design', 'Build', 'Test', 'Review', 'Security', 'Docs', 'Release']
const STAGE_OF: Record<string, string> = {
  planner: 'Plan',
  architect: 'Design',
  developer: 'Build',
  tester: 'Test',
  reviewer: 'Review',
  security: 'Security',
  'docs-writer': 'Docs',
  'release-engineer': 'Release',
}
const SPIN = ['◐', '◓', '◑', '◒']
const MAX_RUNS = 100

// Module variable only steers the animation timer; the drawing reads $.state.
let anyRunning = false
let leadBusy = false

/** Bookkeeping must never block an agent or tool call: swallow its errors. */
async function quietly(work: () => Promise<unknown>): Promise<void> {
  try {
    await work()
  } catch {
    // display only; ignore
  }
}

const shortType = (t: string) => t.replace(/^[^:]+:/, '')
const stageOf = (type: string) => STAGE_OF[type] ?? 'Other'

function fmtTokens(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
  return String(n)
}

function fmtTime(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000))
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)
  return `${m}m ${s % 60}s`
}

/** A short, human line for what a tool call is doing. */
function describe(e: { tool: string } & Record<string, unknown>): string {
  const str = (k: string) => (typeof e[k] === 'string' ? (e[k] as string) : '')
  const file = (k: string) => str(k).split(/[\\/]/).pop() || 'a file'
  const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s)
  switch (e.tool) {
    case 'Read':
      return `Reading ${file('file_path')}`
    case 'Edit':
      return `Editing ${file('file_path')}`
    case 'Write':
      return `Writing ${file('file_path')}`
    case 'Grep':
      return `Searching for "${cut(str('pattern'), 30)}"`
    case 'Glob':
      return `Finding files ${cut(str('pattern'), 30)}`
    case 'Bash':
    case 'PowerShell':
      return cut(str('description') || `Running ${str('command')}`, 70)
    case 'WebSearch':
      return `Searching the web: ${cut(str('query'), 40)}`
    case 'WebFetch':
      return 'Reading a web page'
    default:
      return `Using ${e.tool}`
  }
}

/** Open (or bring forward) the pane and remember whether a surface drew it. */
async function openPane($: EngineInterface): Promise<void> {
  const res = await $.ui.open({ id: PANE, title: TITLE })
  await update($, paneOpen, () => res.isPlaced)
}

function endStatus(s: string): RunStatus | null {
  if (s === 'completed' || s === 'idle') return 'done'
  if (s === 'failed') return 'failed'
  if (s === 'killed') return 'stopped'
  return null
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'agent-board',
      description: 'Show the live agent workflow pane',
    })

    // Poll the engine's agent list for live tokens, progress text and endings.
    $.clock.every(1000, async () => {
      const list = await read($, runs)
      anyRunning = list.some(r => r.status === 'running')
      if (!anyRunning) return
      const agents = await $.agent.list()
      await update($, runs, current => {
        let changed = false
        const updated = current.map(r => {
          if (r.status !== 'running') return r
          const info = agents.find(a => a.id === r.id)
          if (!info) return r
          const ended = endStatus(info.status)
          const label = info.label?.split('\n')[0]?.trim() ?? ''
          const bubble = label && label !== r.task ? label : r.bubble
          const tokens = Math.max(r.tokens, info.tokenCount ?? 0)
          if (!ended && bubble === r.bubble && tokens === r.tokens) return r
          changed = true
          return {
            ...r,
            bubble,
            tokens,
            status: ended ?? r.status,
            endedAt: ended ? Date.now() : r.endedAt,
          }
        })
        return changed ? updated : current
      })
    })

    // Animation: advance the frame only while an agent runs.
    $.clock.every(300, async () => {
      if (anyRunning || leadBusy) await update($, frame, n => ((n ?? 0) + 1) % 10_000)
    })

    return next(e)
  })

  on('command.run', { command: 'agent-board' }, async $ => {
    await openPane($)
    return { text: 'Agent workflow pane opened.' }
  })

  // Closing the pane (by the person or the engine) brings the button back.
  on('ui.close', { id: PANE }, async ($, e, next) => {
    const res = await next(e)
    await quietly(() => update($, paneOpen, () => false))
    return res
  })

  // A row in the desktop app's right-click menu.
  on('ui.render', { component: 'ContextMenu' }, ($, e) => {
    const { Button, Text } = $.ui.resolve(e)
    return (
      <Button key="show-agent-workflow" onPress={() => openPane($)}>
        Show agent workflow <Text dimColor>Agents, stages, tokens and loops</Text>
      </Button>
    )
  })

  // A small button above the prompt while the pane is closed.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || (await read($, paneOpen))) return next(e)
    const { Box, Button } = $.ui.resolve(e)
    return (
      <Box>
        <Button key="open-agent-workflow" label="Agent workflow" onPress={() => openPane($)} />
      </Box>
    )
  })

  // The lead session's turn starts and ends (an agent's own turns carry agentId).
  on('turn.start', async ($, e, next) => {
    if (!e.agentId) {
      leadBusy = true
      const startedAt = Date.now()
      await quietly(() => update($, lead, () => ({ busy: true, bubble: 'Thinking', tools: 0, startedAt })))
    }
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    if (!e.agentId) {
      leadBusy = false
      await quietly(() => update($, lead, () => IDLE_LEAD))
    }
    return next(e)
  })

  // A new agent run starts.
  on('agent.spawn', async ($, e, next) => {
    const res = await next(e)
    if (res.deny || !res.agentId) return res
    const type = shortType(e.subagentType)
    const run: AgentRun = {
      id: res.agentId,
      callId: e.tool_use_id,
      type,
      stage: stageOf(type),
      task: e.description,
      run: 1,
      status: 'running',
      bubble: `Starting: ${e.description}`,
      tokens: 0,
      tools: 0,
      startedAt: Date.now(),
      endedAt: null,
    }
    await quietly(() =>
      update($, runs, list => {
        run.run = list.filter(r => r.type === type).length + 1
        return [...list, run].slice(-MAX_RUNS)
      }),
    )
    anyRunning = true
    void quietly(() => openPane($))
    return res
  })

  // Tool calls made inside an agent feed its bubble and tool count.
  on('tool.call', async ($, e, next) => {
    // Every tool call carries these; read them before the agentId check narrows `e`.
    const { tool, tool_use_id: callId } = e as unknown as { tool: string; tool_use_id: string }
    if (e.agentId) {
      const id = e.agentId
      const line = describe(e as unknown as { tool: string } & Record<string, unknown>)
      await quietly(() =>
        update($, runs, list =>
          list.some(r => r.id === id && r.status === 'running')
            ? list.map(r => (r.id === id ? { ...r, bubble: line, tools: r.tools + 1 } : r))
            : list,
        ),
      )
      return next(e)
    }

    // The lead's own tool call feeds the "Tech lead" card (the Agent call itself
    // is the start of an agent card, not lead work).
    if (tool !== 'Agent') {
      const line = describe(e as unknown as { tool: string } & Record<string, unknown>)
      await quietly(() =>
        update($, lead, l => (l.busy ? { ...l, bubble: line, tools: l.tools + 1 } : l)),
      )
    }

    // The Agent tool call on the main loop: its result carries the final tokens.
    const res = await next(e)
    if (tool === 'Agent' && !res.deny) {
      const out = res.result as unknown as { totalTokens?: unknown; totalToolUseCount?: unknown }
      const total = typeof out?.totalTokens === 'number' ? out.totalTokens : null
      const tools = typeof out?.totalToolUseCount === 'number' ? out.totalToolUseCount : null
      if (total !== null) {
        await quietly(() =>
          update($, runs, list =>
            list.map(r => (r.callId === callId ? { ...r, tokens: total, tools: tools ?? r.tools } : r)),
          ),
        )
      }
    }
    return res
  })

  // An agent run ends.
  on('agent.report', async ($, e, next) => {
    const status: RunStatus = e.status === 'completed' ? 'done' : e.status === 'failed' ? 'failed' : 'stopped'
    await quietly(() =>
      update($, runs, list =>
        list.map(r =>
          r.id === e.agentId && r.status === 'running'
            ? { ...r, status, endedAt: Date.now(), bubble: status === 'done' ? 'Finished' : `Ended: ${status}` }
            : r,
        ),
      ),
    )
    return next(e)
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const els = $.ui.resolve(e)
    const { Box, Text, Button, Progress } = els
    // Faces are vector pictures: the terminal has no Svg, so it shows text only.
    const Svg = 'Svg' in els ? els.Svg : null
    const picture = (key: string, type: string, status: RunStatus, size: number) =>
      Svg ? (
        <Svg
          key={key}
          source={avatarSvg(type, faceState(status))}
          // The name is already in the text beside it; the picture adds the mood.
          alt={`Face, ${faceState(status)}`}
          width={size}
          height={size}
          // Only a working face moves. Drawn in a frame, its animation obeys the
          // system's Reduce Motion setting; as a plain image it would not.
          isInteractive={status === 'running'}
        />
      ) : null
    const face = (r: AgentRun, size: number) => picture(`face-${r.id}-${r.status}`, r.type, r.status, size)
    const list = await read($, runs)
    const leadNow = await read($, lead)
    const tick = await read($, frame)
    const now = Date.now()
    const spin = SPIN[tick % SPIN.length]
    const dots = '.'.repeat((tick % 3) + 1)

    const active = list.filter(r => r.status === 'running')
    // No agent running but the lead is working (triage, reading code, planning).
    const showLead = leadNow.busy && active.length === 0
    const finished = list.filter(r => r.status !== 'running')
    const totalTokens = list.reduce((sum, r) => sum + r.tokens, 0)

    const countByType: Record<string, number> = {}
    for (const r of list) countByType[r.type] = (countByType[r.type] ?? 0) + 1
    const loops = Object.entries(countByType)
      .filter(([, n]) => n > 1)
      .map(([t, n]) => `${t} ×${n}`)

    const stageState = (s: string) =>
      active.some(r => r.stage === s) ? 'active' : finished.some(r => r.stage === s && r.status === 'done') ? 'done' : 'todo'

    return (
      <Box flexDirection="column" gap={1}>
        <Box flexDirection="row" flexWrap="wrap" columnGap={1}>
          {STAGES.map(s => {
            const st = stageState(s)
            return (
              <Text
                key={s}
                bold={st === 'active'}
                color={st === 'active' ? 'claude' : st === 'done' ? 'success' : undefined}
                dimColor={st === 'todo'}
              >
                {st === 'active' ? spin : st === 'done' ? '✓' : '○'} {s}
              </Text>
            )
          })}
        </Box>

        {list.length === 0 && !showLead && (
          <Text dimColor>
            No agents yet. Run /dev-team:build-app or /dev-team:update-app and each agent appears here while it works.
          </Text>
        )}

        {showLead && (
          <Box key="lead" flexDirection="column" borderStyle="round" borderColor="claude" paddingX={1}>
            <Box flexDirection="row" columnGap={1}>
              {picture('face-lead', 'lead', 'running', 56)}
              <Box flexDirection="column">
                <Box flexDirection="row" columnGap={1}>
                  <Text bold color="claude">
                    {spin} Tech lead
                  </Text>
                  <Text dimColor>planning and coordinating</Text>
                </Box>
                <Text dimColor maxLines={1}>
                  Works on its own until the next agent starts
                </Text>
              </Box>
            </Box>
            <Box borderStyle="round" borderColor="suggestion" paddingX={1}>
              <Text italic maxLines={2}>
                💬 {leadNow.bubble}
                {dots}
              </Text>
            </Box>
            <Progress label="Tech lead working" />
            <Text dimColor>
              {leadNow.tools} tool calls · {fmtTime(now - leadNow.startedAt)}
            </Text>
          </Box>
        )}

        {active.map(r => (
          <Box key={r.id} flexDirection="column" borderStyle="round" borderColor="claude" paddingX={1}>
            <Box flexDirection="row" columnGap={1}>
              {face(r, 56)}
              <Box flexDirection="column">
                <Box flexDirection="row" columnGap={1}>
                  <Text bold color="claude">
                    {spin} {displayName(r.type)}
                  </Text>
                  <Text dimColor>
                    run {r.run} · {r.stage}
                  </Text>
                </Box>
                <Text dimColor maxLines={1}>
                  {r.task}
                </Text>
              </Box>
            </Box>
            <Box borderStyle="round" borderColor="suggestion" paddingX={1}>
              <Text italic maxLines={2}>
                💬 {r.bubble}
                {dots}
              </Text>
            </Box>
            <Progress label={`${displayName(r.type)} working`} />
            <Text dimColor>
              {fmtTokens(r.tokens)} tokens · {r.tools} tool calls · {fmtTime(now - r.startedAt)}
            </Text>
          </Box>
        ))}

        {finished.length > 0 && (
          <Box flexDirection="column">
            <Text bold>Finished</Text>
            {finished.slice(-12).map(r => (
              <Box key={r.id} flexDirection="row" columnGap={1}>
                {face(r, 24)}
                <Text dimColor={r.status === 'done'} color={r.status === 'failed' ? 'error' : undefined} maxLines={1}>
                  {r.status === 'done' ? '✓' : r.status === 'failed' ? '✗' : '■'} {displayName(r.type)} #{r.run} · {r.task} ·{' '}
                  {fmtTokens(r.tokens)} tok · {r.tools} tools · {fmtTime((r.endedAt ?? now) - r.startedAt)}
                </Text>
              </Box>
            ))}
          </Box>
        )}

        {list.length > 0 && (
          <Box flexDirection="column">
            <Text>
              Runs {list.length} · Tokens {fmtTokens(totalTokens)}
              {loops.length > 0 ? ` · Loops: ${loops.join(', ')}` : ''}
            </Text>
            <Text dimColor>Agent tokens only; the lead session's own usage is not included.</Text>
            <Button
              key="clear"
              label="Clear finished"
              onPress={() => update($, runs, all => all.filter(r => r.status === 'running'))}
            />
          </Box>
        )}
      </Box>
    )
  })
}
