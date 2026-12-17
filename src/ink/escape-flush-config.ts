/**
 * Shared escape-disambiguation flush window for the stdin parser.
 *
 * The default 50ms window distinguishes a lone ESC from a split escape
 * sequence. Interactive overlays (the opencode-style dialogs) want a lone ESC
 * to dismiss immediately, so they can temporarily shorten the window while
 * they are frontmost. Reset to 50ms when no overlay is active.
 */
const DEFAULT_ESCAPE_FLUSH_TIMEOUT_MS = 50
let escapeFlushTimeoutMs = DEFAULT_ESCAPE_FLUSH_TIMEOUT_MS

export function normalEscapeFlushTimeout(): number {
  return escapeFlushTimeoutMs
}

export function setNormalEscapeFlushTimeout(ms: number | undefined): void {
  escapeFlushTimeoutMs = ms === undefined ? DEFAULT_ESCAPE_FLUSH_TIMEOUT_MS : ms
}
