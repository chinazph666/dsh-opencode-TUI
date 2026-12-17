/**
 * Pure state model for the opencode-style overlay layer.
 *
 * One overlay can own the prompt slot at a time. The state is intentionally
 * plain data so the key handling and rendering are deterministic and easy to
 * exercise without the Ink renderer.
 */
export interface OpencodeOverlayItem {
  readonly id: string
  readonly label: string
  readonly description?: string
  /** Optional semantic action carried back to Chat on Enter. */
  readonly action?: string
}

export interface OpencodeOverlayState {
  readonly kind: string
  readonly title: string
  readonly subtitle?: string
  readonly query: string
  readonly index: number
  readonly input: string
  readonly inputOnly: boolean
  readonly searchable: boolean
  readonly placeholder?: string
  readonly emptyText?: string
  readonly lines: readonly string[]
  readonly items: readonly OpencodeOverlayItem[]
  readonly hint?: string
}

export interface OpencodeOverlayInit {
  kind: string
  title: string
  subtitle?: string
  input?: string
  inputOnly?: boolean
  searchable?: boolean
  placeholder?: string
  emptyText?: string
  lines?: readonly string[]
  items?: readonly OpencodeOverlayItem[]
  hint?: string
}

export function createOverlay(init: OpencodeOverlayInit): OpencodeOverlayState {
  return {
    kind: init.kind,
    title: init.title,
    ...(init.subtitle === undefined ? {} : { subtitle: init.subtitle }),
    query: '',
    index: 0,
    input: init.input ?? '',
    inputOnly: init.inputOnly === true,
    searchable: init.searchable === true,
    ...(init.placeholder === undefined ? {} : { placeholder: init.placeholder }),
    ...(init.emptyText === undefined ? {} : { emptyText: init.emptyText }),
    lines: init.lines ?? [],
    items: init.items ?? [],
    ...(init.hint === undefined ? {} : { hint: init.hint }),
  }
}

export function filterOverlayItems(state: OpencodeOverlayState): readonly OpencodeOverlayItem[] {
  if (!state.searchable) return state.items
  const q = state.query.trim().toLowerCase()
  if (q === '') return state.items
  return state.items.filter(item =>
    item.label.toLowerCase().includes(q)
    || (item.description?.toLowerCase().includes(q) ?? false))
}

export function moveOverlayIndex(index: number, delta: number, count: number): number {
  if (count <= 0) return 0
  return ((index + delta) % count + count) % count
}

export function editOverlayText(
  state: OpencodeOverlayState,
  edit: { append?: string; backspace?: boolean },
): OpencodeOverlayState {
  const field = state.inputOnly ? 'input' : 'query'
  let next = state[field]
  if (edit.backspace === true) next = [...next].slice(0, -1).join('')
  if (edit.append !== undefined) next += edit.append
  if (next === state[field]) return state
  return { ...state, [field]: next, index: 0 }
}

export function serializeItemAction(action: string, id: string): string {
  return `${action}:${id}`
}

export function parseItemAction(value: string | undefined): { action: string; id: string } | undefined {
  if (value === undefined) return undefined
  const at = value.indexOf(':')
  if (at <= 0) return undefined
  return { action: value.slice(0, at), id: value.slice(at + 1) }
}
