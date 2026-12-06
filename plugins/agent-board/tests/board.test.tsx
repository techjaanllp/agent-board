import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'agent-board',
  component: 'Pane',
  requestId: 'agent-board',
  props: {
    title: 'Agent workflow',
    isFocused: false,
    bodyColumns: 60,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 30 },
    view: {},
  },
} as const

// What the engine adds to every spawn; the tests only vary the call itself.
const SPAWN = {
  provider: { plugin: 'engine', tier: 'core' },
  parentModel: 'test-model',
  background: true,
  fork: false,
} as const

test('the pane is empty before any agent runs', async $ => {
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /No agents yet/ }))?.text).toMatch(/No agents yet/)
  await ui.unmount()
})

test('a running agent shows its card, bubble and stage, on every surface', async ($, on) => {
  // Stand-ins for the engine.
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('agent.spawn', () => ({ model: 'test-model', agentId: 'a1' }))
  on('tool.call', () => ({ result: {} }))

  await $.agent.spawn({ ...SPAWN,
    tool_use_id: 'call-1',
    prompt: 'Build the to-do list UI',
    description: 'Build to-do UI',
    subagentType: 'dev-team:developer',
  })
  await $.tool.call({ tool: 'Read', file_path: 'C:/proj/src/app.js', agentId: 'a1' })

  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect((await ui.find({ type: 'Text', text: /Developer/ }))?.text).toMatch(/Developer/)
    expect((await ui.find({ type: 'Text', text: /Reading app\.js/ }))?.text).toMatch(/Reading app\.js/)
    expect((await ui.find({ type: 'Text', text: /run 1 · Build/ }))?.text).toMatch(/run 1 · Build/)
    expect((await ui.find({ type: 'Text', text: /1 tool calls/ }))?.text).toMatch(/1 tool calls/)
    await ui.unmount()
  }
})

test('each agent shows its illustrated face on desktop, and done adds a badge', async ($, on) => {
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('agent.spawn', () => ({ model: 'test-model', agentId: 's1' }))
  on('agent.report', () => ({ text: 'Audit done' }) as never)

  await $.agent.spawn({ ...SPAWN,
    tool_use_id: 'call-s',
    prompt: 'Audit the app',
    description: 'Security audit',
    subagentType: 'dev-team:security',
  })

  let ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  const working = await ui.find({ type: 'Svg' })
  expect(working?.props.alt).toBe('Face, working')
  expect(working?.props.isInteractive).toBe(true)
  expect(working?.props.source).toMatch(/@keyframes bob/)
  expect(working?.props.source).toMatch(/prefers-reduced-motion:reduce/)
  expect(working?.props.source).toMatch(/#1f2a44/) // the security officer's cap
  expect((await ui.find({ type: 'Text', text: /Security/ }))?.text).toMatch(/Security/)
  await ui.unmount()

  await $.agent.report({ agentId: 's1', status: 'completed', text: 'Audit done' } as never)
  ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  const done = await ui.find({ type: 'Svg' })
  expect(done?.props.alt).toBe('Face, done')
  expect(done?.props.isInteractive).toBe(false)
  expect(done?.props.source).toMatch(/#2e9e5b/)
  expect(done?.props.source).not.toMatch(/@keyframes/)
  await ui.unmount()
})

test('an agent type named like an Object builtin gets the robot, not a crash', async ($, on) => {
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('agent.spawn', () => ({ model: 'test-model', agentId: 'x1' }))

  await $.agent.spawn({ ...SPAWN,
    tool_use_id: 'call-x',
    prompt: 'Odd name',
    description: 'Odd name',
    subagentType: 'constructor',
  })

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  const face = await ui.find({ type: 'Svg' })
  expect(face?.props.source).toMatch(/#b0bec5/) // robot head
  expect((await ui.find({ type: 'Text', text: /constructor/ }))?.text).toMatch(/constructor/)
  await ui.unmount()
})

test('a second run of the same agent counts as a loop', async ($, on) => {
  on('ui.open', () => ({ value: { isPlaced: true } }))
  let n = 0
  on('agent.spawn', () => ({ model: 'test-model', agentId: `t${++n}` }))

  for (const id of ['call-a', 'call-b']) {
    await $.agent.spawn({ ...SPAWN,
      tool_use_id: id,
      prompt: 'Run the tests',
      description: 'Run tests',
      subagentType: 'dev-team:tester',
    })
  }

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /run 2 · Test/ }))?.text).toMatch(/run 2 · Test/)
  expect((await ui.find({ type: 'Text', text: /Loops: tester ×2/ }))?.text).toMatch(/tester ×2/)
  await ui.unmount()
})

const ABOVE_PROMPT = {
  plugin: 'agent-board',
  surface: 'desktop',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 10,
    bodyColumns: 80,
    scroll: { offset: 0, bodyRows: 10 },
    view: {},
  },
} as const

test('the right-click menu has a row that opens the pane', async ($, on) => {
  const opened: string[] = []
  on('ui.open', (_, e) => {
    opened.push(e.id)
    return { value: { isPlaced: true } }
  })

  const ui = await $.ui.mount({ plugin: 'agent-board', surface: 'desktop', component: 'ContextMenu', props: {} })
  expect((await ui.find({ type: 'Button' }))?.text).toMatch(/Show agent workflow/)
  await ui.press({ key: 'show-agent-workflow' })
  expect(opened).toEqual(['agent-board'])
  await ui.unmount()
})

test('the button above the prompt shows while the pane is closed, and hides once it opens', async ($, on) => {
  on('ui.open', () => ({ value: { isPlaced: true } }))

  let ui = await $.ui.mount(ABOVE_PROMPT)
  expect((await ui.find({ type: 'Button' }))?.props.label).toBe('Agent workflow')
  await ui.press({ key: 'open-agent-workflow' })
  await ui.unmount()

  // Pane open: no button.
  ui = await $.ui.mount(ABOVE_PROMPT)
  expect(await ui.find({ type: 'Button' })).toBeUndefined()
  await ui.unmount()
})

test('while the lead works alone, the pane shows a Tech lead card with its latest action', async ($, on) => {
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('tool.call', () => ({ result: {} }))

  await $.turn.start({ text: 'fix the ad', turnId: 't1' })
  await $.tool.call({ tool: 'Grep', pattern: 'onResume' })

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect((await ui.find({ type: 'Text', text: /Tech lead/ }))?.text).toMatch(/Tech lead/)
    expect((await ui.find({ type: 'Text', text: /Searching for "onResume"/ }))?.text).toMatch(/onResume/)
    expect((await ui.find({ type: 'Text', text: /1 tool calls/ }))?.text).toMatch(/1 tool calls/)
    expect(await ui.find({ type: 'Text', text: /No agents yet/ })).toBeUndefined()
    await ui.unmount()
  }
})

test('the Tech lead card gives way to an agent card, and goes when the turn ends', async ($, on) => {
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('agent.spawn', () => ({ model: 'test-model', agentId: 'l1' }))
  on('turn.complete', () => ({ text: '' }))

  await $.turn.start({ text: 'fix it', turnId: 't2' })
  await $.agent.spawn({ ...SPAWN,
    tool_use_id: 'call-l',
    prompt: 'Write the failing test',
    description: 'Regression test',
    subagentType: 'dev-team:tester',
  })

  let ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /Tech lead/ })).toBeUndefined()
  expect((await ui.find({ type: 'Text', text: /Tester/ }))?.text).toMatch(/Tester/)
  await ui.unmount()

  await $.turn.complete({ answer: '', durationMs: 5, isAborted: false, turnId: 't2', reason: 'answer' } as never)
  ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /Tech lead/ })).toBeUndefined()
  await ui.unmount()
})
