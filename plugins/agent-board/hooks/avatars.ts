// Illustrated, animated profile pictures for each dev-team agent.
// Pure vector SVG (no embedded images or fonts). A working agent bobs, blinks
// and talks (CSS animation, off under Reduce Motion); a finished one shows its
// mood and a status badge.

export type FaceState = 'working' | 'done' | 'failed' | 'stopped'

type HairStyle = 'short' | 'side' | 'curly' | 'bun' | 'long' | 'spiky' | 'none'

type Look = {
  name: string
  bg: string
  skin: string
  hair: string
  hairStyle: HairStyle
  shirt: string
  /** Accessory drawn over the head (moves with it). */
  headExtra: string
  /** Accessory drawn on the body (does not move). */
  bodyExtra: string
}

const HAIR: Record<Exclude<HairStyle, 'none'>, (c: string) => string> = {
  short: c => `<path d="M19 27 C18 13 46 13 45 27 C42 20 22 20 19 27 Z" fill="${c}"/>`,
  side: c => `<path d="M19 28 C17 12 47 11 45 26 C39 22 28 16 19 28 Z" fill="${c}"/>`,
  curly: c =>
    `<g fill="${c}"><circle cx="21" cy="22" r="5"/><circle cx="26" cy="17" r="5"/><circle cx="32" cy="15" r="5"/><circle cx="38" cy="17" r="5"/><circle cx="43" cy="22" r="5"/></g>`,
  bun: c =>
    `<circle cx="32" cy="11" r="5" fill="${c}"/><path d="M19 27 C18 14 46 14 45 27 C41 21 23 21 19 27 Z" fill="${c}"/>`,
  long: c =>
    `<path d="M18 31 C15 11 49 11 46 31 L47 43 L42 43 L43 26 C38 20 26 20 21 26 L22 43 L17 43 Z" fill="${c}"/>`,
  spiky: c =>
    `<path d="M19 27 L20 16 L24 20 L26 12 L30 18 L33 10 L36 18 L40 12 L41 20 L45 16 L45 27 C40 21 24 21 19 27 Z" fill="${c}"/>`,
}

const DARK = '#2b2b2b'

const LOOKS: Record<string, Look> = {
  planner: {
    name: 'Planner',
    bg: '#dbe7ff',
    skin: '#f1c27d',
    hair: '#4a2f1b',
    hairStyle: 'side',
    shirt: '#3b6fd8',
    headExtra:
      // round glasses + pencil behind the ear
      `<g fill="none" stroke="${DARK}" stroke-width="1.2"><circle cx="27" cy="29" r="3.6"/><circle cx="37" cy="29" r="3.6"/><path d="M30.6 29 L33.4 29"/></g>` +
      `<g transform="rotate(-35 46 22)"><rect x="44" y="14" width="3" height="12" rx="1" fill="#f6c343"/><path d="M44 26 L47 26 L45.5 29 Z" fill="#e9b17a"/></g>`,
    bodyExtra:
      // clipboard
      `<rect x="40" y="49" width="10" height="13" rx="1.5" fill="#c58b4e"/><rect x="41.5" y="51" width="7" height="9" fill="#fff"/><rect x="43" y="47.5" width="4" height="3" rx="1" fill="#777"/>`,
  },
  architect: {
    name: 'Architect',
    bg: '#d8f3ef',
    skin: '#8d5524',
    hair: '#1c1c1c',
    hairStyle: 'short',
    shirt: '#14897a',
    headExtra:
      // yellow hard hat
      `<path d="M18 24 C18 9 46 9 46 24 Z" fill="#f5c518"/><rect x="14" y="22" width="36" height="4" rx="2" fill="#d9a800"/><rect x="30.5" y="11" width="3" height="11" rx="1.5" fill="#ffe066"/>`,
    bodyExtra:
      // rolled blueprint
      `<rect x="14" y="52" width="14" height="5" rx="2.5" fill="#4a90e2"/><circle cx="14" cy="54.5" r="2.5" fill="#2f6db5"/>`,
  },
  developer: {
    name: 'Developer',
    bg: '#ece0ff',
    skin: '#e0ac69',
    hair: '#2a1a12',
    hairStyle: 'spiky',
    shirt: '#7b4fd6',
    headExtra:
      // headphones
      `<path d="M17 30 C16 9 48 9 47 30" fill="none" stroke="${DARK}" stroke-width="3"/><rect x="14" y="25" width="6" height="10" rx="2.5" fill="#444"/><rect x="44" y="25" width="6" height="10" rx="2.5" fill="#444"/>`,
    bodyExtra:
      // hoodie strings + code tag
      `<path d="M29 46 L29 53 M35 46 L35 53" stroke="#e8dcff" stroke-width="1.2"/><text x="40" y="60" font-size="7" font-family="monospace" fill="#fff">&lt;/&gt;</text>`,
  },
  tester: {
    name: 'Tester',
    bg: '#dff5df',
    skin: '#c68642',
    hair: '#3d2314',
    hairStyle: 'curly',
    shirt: '#2f9e44',
    headExtra:
      // lab goggles pushed up on the forehead
      `<rect x="20" y="19" width="24" height="7" rx="3.5" fill="#8fd8f8" stroke="${DARK}" stroke-width="1"/><path d="M32 19 L32 26" stroke="${DARK}" stroke-width="1"/>`,
    bodyExtra:
      // test tube
      `<rect x="44" y="50" width="4" height="11" rx="2" fill="#fff" stroke="#888" stroke-width="0.8"/><rect x="44.5" y="56" width="3" height="4.5" rx="1.5" fill="#53d36a"/>`,
  },
  reviewer: {
    name: 'Reviewer',
    bg: '#ffe8d6',
    skin: '#ffdbac',
    hair: '#8a4b2a',
    hairStyle: 'bun',
    shirt: '#e8743b',
    headExtra:
      // square glasses
      `<g fill="none" stroke="${DARK}" stroke-width="1.3"><rect x="23" y="26" width="7.5" height="6" rx="1"/><rect x="33.5" y="26" width="7.5" height="6" rx="1"/><path d="M30.5 29 L33.5 29"/></g>`,
    bodyExtra:
      // magnifying glass
      `<circle cx="46" cy="53" r="4" fill="#dff3ff" stroke="#555" stroke-width="1.5"/><path d="M43 56 L39 61" stroke="#555" stroke-width="2" stroke-linecap="round"/>`,
  },
  security: {
    name: 'Security',
    bg: '#dde3f0',
    skin: '#a0673e',
    hair: '#111',
    hairStyle: 'none',
    shirt: '#1f2a44',
    headExtra:
      // dark cap with a brim
      `<path d="M18 25 C18 11 46 11 46 25 Z" fill="#1f2a44"/><path d="M30 23 L53 23 L51 27 L30 27 Z" fill="#141c30"/><circle cx="32" cy="13" r="1.5" fill="#ffd34d"/>`,
    bodyExtra:
      // gold shield badge
      `<path d="M32 49 L38 51 L38 56 C38 60 32 62.5 32 62.5 C32 62.5 26 60 26 56 L26 51 Z" fill="#ffd34d" stroke="#c9a000" stroke-width="0.8"/><path d="M29.5 55.5 L31.5 57.5 L35 53.5" fill="none" stroke="#1f2a44" stroke-width="1.3"/>`,
  },
  'docs-writer': {
    name: 'Docs writer',
    bg: '#ffe0e6',
    skin: '#f5d0a9',
    hair: '#b5651d',
    hairStyle: 'long',
    shirt: '#c2185b',
    headExtra:
      // red beret
      `<ellipse cx="30" cy="16" rx="15" ry="5" fill="#c0392b"/><circle cx="30" cy="11" r="1.6" fill="#c0392b"/>`,
    bodyExtra:
      // quill in a pocket
      `<rect x="38" y="52" width="9" height="7" rx="1" fill="#a01248"/><path d="M42 52 C44 45 49 42 50 41 C49 45 46 49 43 52 Z" fill="#fff" stroke="#999" stroke-width="0.6"/>`,
  },
  'release-engineer': {
    name: 'Release engineer',
    bg: '#fff3cc',
    skin: '#6b4423',
    hair: '#0f0f0f',
    hairStyle: 'short',
    shirt: '#ef6c00',
    headExtra:
      // headset with a mic
      `<path d="M18 29 C17 11 47 11 46 29" fill="none" stroke="#333" stroke-width="2"/><rect x="15" y="25" width="5" height="8" rx="2" fill="#333"/><path d="M17.5 33 Q19 38 26 37" fill="none" stroke="#333" stroke-width="1.5"/><circle cx="26.5" cy="37" r="1.5" fill="#333"/>`,
    bodyExtra:
      // rocket pin
      `<g transform="rotate(35 44 54)"><path d="M44 47 C47 50 47 55 46 58 L42 58 C41 55 41 50 44 47 Z" fill="#fff" stroke="#999" stroke-width="0.6"/><circle cx="44" cy="52" r="1.4" fill="#4a90e2"/><path d="M42 58 L44 61.5 L46 58 Z" fill="#ff7043"/></g>`,
  },
}

const BADGE: Record<Exclude<FaceState, 'working'>, string> = {
  done: `<circle cx="53" cy="53" r="8" fill="#2e9e5b" stroke="#fff" stroke-width="2"/><path d="M49 53 L52 56 L57 50" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  failed: `<circle cx="53" cy="53" r="8" fill="#d64545" stroke="#fff" stroke-width="2"/><path d="M50 50 L56 56 M56 50 L50 56" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`,
  stopped: `<circle cx="53" cy="53" r="8" fill="#8a8f98" stroke="#fff" stroke-width="2"/><rect x="50" y="50" width="6" height="6" rx="1" fill="#fff"/>`,
}

// Animation is CSS, not SMIL, so the system's Reduce Motion setting stops it:
// an SVG drawn as an image still answers prefers-reduced-motion.
const MOTION_CSS =
  `<style>` +
  `.bob{animation:bob 1.3s ease-in-out infinite}` +
  `.eye{transform-box:fill-box;transform-origin:center;animation:blink 3.2s infinite}` +
  `.talk{transform-box:fill-box;transform-origin:center;animation:talk .9s infinite}` +
  `.light{animation:light 1.5s infinite}` +
  `@keyframes bob{50%{transform:translateY(-1.6px)}}` +
  `@keyframes blink{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}` +
  `@keyframes talk{0%,100%{transform:scaleY(.8)}25%{transform:scaleY(2.2)}50%{transform:scaleY(.9)}75%{transform:scaleY(1.8)}}` +
  `@keyframes light{0%,100%{fill:#ff5252}33%{fill:#ffd740}66%{fill:#69f0ae}}` +
  `@media (prefers-reduced-motion:reduce){*{animation:none!important}}` +
  `</style>`

function eyes(isWorking: boolean): string {
  const cls = isWorking ? ' class="eye"' : ''
  return (
    `<ellipse${cls} cx="27" cy="29" rx="1.6" ry="1.9" fill="${DARK}"/>` +
    `<ellipse${cls} cx="37" cy="29" rx="1.6" ry="1.9" fill="${DARK}"/>`
  )
}

function mouth(state: FaceState): string {
  if (state === 'working') {
    return `<ellipse class="talk" cx="32" cy="35.5" rx="2.6" ry="1" fill="#7a2e2e"/>`
  }
  if (state === 'failed') return `<path d="M28 37 Q32 33.5 36 37" fill="none" stroke="#7a2e2e" stroke-width="1.5" stroke-linecap="round"/>`
  if (state === 'stopped') return `<path d="M28.5 36 L35.5 36" stroke="#7a2e2e" stroke-width="1.5" stroke-linecap="round"/>`
  return `<path d="M27.5 34.5 Q32 38.5 36.5 34.5" fill="none" stroke="#7a2e2e" stroke-width="1.5" stroke-linecap="round"/>`
}

function person(look: Look, state: FaceState): string {
  const isWorking = state === 'working'
  const bob = isWorking ? ' class="bob"' : ''
  const hair = look.hairStyle === 'none' ? '' : HAIR[look.hairStyle](look.hair)
  return (
    `<path d="M9 64 C11 48 21 43.5 32 43.5 C43 43.5 53 48 55 64 Z" fill="${look.shirt}"/>` +
    `<rect x="28.5" y="37" width="7" height="8" fill="${look.skin}"/>` +
    look.bodyExtra +
    `<g${bob}>` +
    (look.hairStyle === 'long' ? hair : '') +
    `<circle cx="19.5" cy="30" r="3" fill="${look.skin}"/><circle cx="44.5" cy="30" r="3" fill="${look.skin}"/>` +
    `<circle cx="32" cy="28" r="13" fill="${look.skin}"/>` +
    (look.hairStyle === 'long' ? '' : hair) +
    eyes(isWorking) +
    `<circle cx="24" cy="33" r="1.8" fill="#ff8a80" opacity="0.35"/><circle cx="40" cy="33" r="1.8" fill="#ff8a80" opacity="0.35"/>` +
    mouth(state) +
    look.headExtra +
    `</g>`
  )
}

function robot(state: FaceState): string {
  const isWorking = state === 'working'
  const bob = isWorking ? ' class="bob"' : ''
  const light = isWorking ? ' class="light"' : ''
  return (
    `<path d="M9 64 C11 48 21 44 32 44 C43 44 53 48 55 64 Z" fill="#607d8b"/>` +
    `<g${bob}>` +
    `<path d="M32 15 L32 9" stroke="#90a4ae" stroke-width="2"/><circle${light} cx="32" cy="8" r="2.5" fill="#ff5252"/>` +
    `<rect x="18" y="15" width="28" height="24" rx="6" fill="#b0bec5"/>` +
    `<rect x="22" y="22" width="7" height="6" rx="1.5" fill="#263238"/><rect x="35" y="22" width="7" height="6" rx="1.5" fill="#263238"/>` +
    `<rect x="26" y="32" width="12" height="3" rx="1.5" fill="#263238"/>` +
    `</g>`
  )
}

const BG_OTHER = '#e6ecef'

/** A complete SVG document for the agent's face in the given state. */
/** Own entries only: a type named like an Object builtin ("constructor") is not a face. */
function lookOf(type: string): Look | undefined {
  return Object.hasOwn(LOOKS, type) ? LOOKS[type] : undefined
}

export function avatarSvg(type: string, state: FaceState): string {
  const look = lookOf(type)
  const body = look ? person(look, state) : robot(state)
  const badge = state === 'working' ? '' : (BADGE[state] ?? '')
  const bg = look ? look.bg : BG_OTHER
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">` +
    (state === 'working' ? MOTION_CSS : '') +
    `<defs><clipPath id="c"><circle cx="32" cy="32" r="31"/></clipPath></defs>` +
    `<g clip-path="url(#c)"><rect width="64" height="64" fill="${bg}"/>${body}</g>` +
    `<circle cx="32" cy="32" r="31" fill="none" stroke="#ffffff" stroke-opacity="0.8" stroke-width="2"/>` +
    badge +
    `</svg>`
  )
}

/** Display name for the agent's card. */
export function displayName(type: string): string {
  return lookOf(type)?.name ?? type
}

/** The agent types that have their own illustrated face. */
export const FACE_TYPES = Object.keys(LOOKS)
