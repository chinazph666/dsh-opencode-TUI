/**
 * OpenCode-compatible command catalog.
 *
 * The existing TUI keeps its own `LOCAL_COMMANDS` surface. This catalog adds
 * the opencode-style names/aliases and the wording that opencode users expect
 * from the command palette and `/` completion, without changing the backend
 * contract or the original command implementations.
 */
export interface OpencodeCommandSpec {
  /** Canonical command name (no leading slash). */
  readonly name: string
  readonly aliases?: readonly string[]
  /** Short description shown in `/` completion and the command palette. */
  readonly description: string
  /** Title used by the opencode-style picker/dialog. */
  readonly title: string
  readonly section: 'session' | 'model' | 'config' | 'plugin' | 'system' | 'prompt'
}

export const OPENCODE_COMMANDS: readonly OpencodeCommandSpec[] = [
  { name: 'sessions', aliases: ['continue'], description: 'Switch session', title: 'Sessions', section: 'session' },
  { name: 'new', description: 'Create a new session', title: 'New session', section: 'session' },
  { name: 'clear', description: 'Clear the current view', title: 'Clear session', section: 'session' },
  { name: 'open', aliases: ['projects', 'project'], description: 'Open a project or session', title: 'Search sessions and projects', section: 'session' },
  { name: 'fork', description: 'Fork session', title: 'Fork session', section: 'session' },
  { name: 'compact', description: 'Compact session', title: 'Compact session', section: 'session' },
  { name: 'undo', description: 'Undo the last message', title: 'Undo', section: 'session' },
  { name: 'redo', description: 'Redo the last undo', title: 'Redo', section: 'session' },
  { name: 'rename', description: 'Rename session', title: 'Rename session', section: 'session' },
  { name: 'timeline', description: 'Open the timeline', title: 'Timeline', section: 'session' },
  { name: 'find', description: 'Search commands in session', title: 'Find in session', section: 'session' },
  { name: 'copy', description: 'Copy the last response', title: 'Copy response', section: 'session' },
  { name: 'export', description: 'Export session', title: 'Export session', section: 'session' },
  { name: 'btw', description: 'Ask a side question', title: '/btw', section: 'prompt' },

  { name: 'models', description: 'Select model', title: 'Select model', section: 'model' },
  { name: 'agents', description: 'Select agent', title: 'Select agent', section: 'model' },
  { name: 'goal', description: 'Show or set the session goal', title: 'Goal', section: 'model' },
  { name: 'variants', aliases: ['thinking', 'effort'], description: 'Select model variant', title: 'Select model variant', section: 'model' },
  { name: 'connect', aliases: ['login', 'auth'], description: 'Connect an integration', title: 'Connect an integration', section: 'model' },
  { name: 'settings', description: 'Open settings', title: 'Settings', section: 'config' },
  { name: 'status', description: 'Show session and MCP status', title: 'Status', section: 'config' },
  { name: 'usage', description: 'Show workspace usage', title: 'Usage', section: 'config' },
  { name: 'themes', description: 'Switch color theme', title: 'Themes', section: 'config' },
  { name: 'help', description: 'Show shortcuts and commands', title: 'Help', section: 'config' },
  { name: 'reload', description: 'Reload configuration', title: 'Reload configuration', section: 'config' },
  { name: 'debug', description: 'Show debug information', title: 'Debug', section: 'config' },

  { name: 'plugins', description: 'Open the plugin manager', title: 'Plugins', section: 'plugin' },
  { name: 'mcps', description: 'Show MCP servers', title: 'MCP servers', section: 'plugin' },
  { name: 'skills', description: 'Select a skill', title: 'Select a skill', section: 'plugin' },
  { name: 'editor', description: 'Open editor', title: 'Open editor', section: 'plugin' },
  { name: 'cd', description: 'Change working directory', title: 'Change directory', section: 'plugin' },
  { name: 'worktrees', description: 'Manage git worktrees', title: 'Worktrees', section: 'plugin' },
  { name: 'terminal', description: 'Open terminal', title: 'Terminal', section: 'plugin' },
  { name: 'diff', description: 'Show changes', title: 'Diff', section: 'plugin' },
  { name: 'stats', description: 'Show usage statistics', title: 'Usage statistics', section: 'plugin' },
  { name: 'pair', description: 'Pair a device', title: 'Pair', section: 'plugin' },
  { name: 'highlights', description: "See what's new", title: "What's new in dsh-opencode-TUI", section: 'plugin' },

  { name: 'permission', description: 'Show permission mode', title: 'Permission', section: 'system' },
  { name: 'restart', description: 'Restart the service', title: 'Restart service', section: 'system' },
  { name: 'update', description: 'Check for updates', title: 'Update', section: 'system' },
  { name: 'exit', aliases: ['quit', 'q'], description: 'Exit the application', title: 'Exit', section: 'system' },
]

const BY_NAME = new Map<string, OpencodeCommandSpec>()
const BY_ALIAS = new Map<string, OpencodeCommandSpec>()
for (const command of OPENCODE_COMMANDS) {
  BY_NAME.set(command.name, command)
  for (const alias of command.aliases ?? []) BY_ALIAS.set(alias, command)
}

/** Resolve any opencode command name or alias (no leading slash). */
export function findOpencodeCommand(name: string): OpencodeCommandSpec | undefined {
  const key = name.replace(/^\//u, '').trim().toLowerCase()
  return BY_NAME.get(key) ?? BY_ALIAS.get(key)
}

/**
 * Names routed through the opencode compatibility layer even while the
 * channel is still starting up (or failed to open). This keeps the shell
 * usable instead of refusing local UI commands at the readiness gate.
 */
export function isOpencodeCommandName(name: string): boolean {
  const key = name.replace(/^\//u, '').trim().toLowerCase()
  return BY_NAME.has(key) || BY_ALIAS.has(key)
}

/**
 * Aliases that should be rewritten before dispatch. We deliberately leave
 * commands with rich existing implementations (`resume`, `model`, `theme`,
 * `plugin`, `mcp`, `login`, ...) on their original paths; only aliases with
 * no conflicting existing behavior are rewritten here.
 */
export function resolveOpencodeTypedName(name: string): string {
  const key = name.replace(/^\//u, '').trim().toLowerCase()
  switch (key) {
    case 'continue':
      return 'sessions'
    case 'projects':
    case 'project':
      return 'open'
    default:
      return key
  }
}

/** Commands whose existing handlers should also be reachable before ready. */
export function isOpencodeBootSafe(name: string): boolean {
  return isOpencodeCommandName(name)
}

/** Completion rows for `/` input, matching `completeCommands`'s shape. */
export function opencodeCommandCompletions(input: string): readonly {
  name: string
  description: string
  replacement: string
  commandLine: string
}[] {
  if (!input.startsWith('/') || /[\r\n]/u.test(input)) return []
  const body = input.slice(1)
  if (/[\t ]/u.test(body)) return []
  const prefix = body.toLowerCase()
  return OPENCODE_COMMANDS
    .filter(command => command.name.startsWith(prefix))
    .map(command => ({
      name: command.name,
      description: command.description,
      replacement: `/${command.name} `,
      commandLine: `/${command.name}`,
    }))
}

/** Palette rows (command names + localized descriptions are merged in Chat). */
export function opencodePaletteEntries(): readonly OpencodeCommandSpec[] {
  return OPENCODE_COMMANDS
}

/** OpenCode home-screen prompt examples. */
export const OPENCODE_HOME_EXAMPLES: readonly string[] = [
  'Fix a TODO in the codebase',
  'What is the tech stack of this project',
  'Fix broken tests',
]

/** Shell-mode placeholder shown when the draft starts with `!`. */
export const OPENCODE_SHELL_HINT = '! shell mode — try ls -la, git status, pwd'
