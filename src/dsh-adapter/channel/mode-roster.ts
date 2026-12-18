import type { Context } from '@deepseek-ai/cordis'
import type { Agent } from '@deepseek-ai/dsh-agent'
import {
  canonicalPresetFor,
  type SessionModeSpec,
} from '../../sessionModes.js'
import {
  permissionBundlesFromService,
  permissionPresetSnapshotFromService,
  type PermissionPresetBundle,
} from './permissions.js'
import type { PermissionPresetSnapshot } from './types.js'

/** Durable identities the configured modes already own; a runtime preset with
 *  one of them is the same switch by another route and never duplicated. */
export function configuredPermissionIds(modes: readonly SessionModeSpec[]): ReadonlySet<string> {
  return new Set(modes.flatMap(spec => spec.permission === undefined ? [] : [spec.permission]))
}

/** Canonical targets of the STATIC modes. On a stock table that is the three
 *  built-in names; on renamed tables the deployment's own names for the same
 *  bundles. They are never dynamic entries: the indicator would otherwise
 *  snap to a dynamic look-alike instead of the static mode. */
export function staticCanonicalTargets(
  modes: readonly SessionModeSpec[],
  bundles: readonly PermissionPresetBundle[],
): ReadonlySet<string> {
  const targets = new Set<string>()
  for (const spec of modes) {
    if (spec.permission !== undefined || spec.sandbox === undefined || spec.approval === undefined) continue
    const canonical = canonicalPresetFor(spec.sandbox, spec.approval, bundles)
    if (canonical !== undefined) targets.add(canonical)
  }
  return targets
}

/** The mounted `permissionPresets` registry as a runtime snapshot, or
 *  undefined when no runtime table is mounted (legacy/unavailable tables are
 *  not a roster). Reads are fail-closed: a throwing registry is no roster. */
export function readRuntimePermissionSnapshot(
  ctx: Context,
  target: Agent,
): PermissionPresetSnapshot | undefined {
  let service: unknown
  try {
    service = ctx.get('permissionPresets')
  } catch {
    return undefined
  }
  if (service === undefined) return undefined
  const snapshot = permissionPresetSnapshotFromService(service, target.session)
  return snapshot.availability === 'runtime' ? snapshot : undefined
}

/** Warn at most once per (agent, identity, reason) — a registry that keeps
 *  re-listing an unusable preset must not flood the log on every rebuild. */
export function warnOnceForPermissionEntry(
  warned: Set<string>,
  warn: (message: string) => void,
  target: Agent,
  value: string,
  reason: string,
): void {
  const key = `${String(target.id)}:${value}:${reason}`
  if (warned.has(key)) return
  if (warned.size >= 200) warned.clear()
  warned.add(key)
  warn(`dsh-tui: permission preset "${value}" skipped from Shift+Tab (${reason})`)
}

/** The Shift+Tab roster: configured/default modes only (Build <-> Plan).
 *  Runtime permission presets stay reachable through `/permission`. */
export interface PermissionModeRoster {
  /** LIVE roster. The array identity is stable and mutated in place, so a
   *  consumer that captured it at construction always sees the latest
   *  roster after {@link PermissionModeRoster.rebuild}. */
  readonly modes: readonly SessionModeSpec[]
  /** Re-read the runtime preset registry for `target` and re-derive. */
  rebuild(target: Agent): void
  /** Runtime snapshot for `target`, undefined when no runtime table is mounted. */
  readSnapshot(target: Agent): PermissionPresetSnapshot | undefined
  /** Canonical preset name for one effective sandbox/approval bundle. */
  canonicalFor(
    sandbox: NonNullable<SessionModeSpec['sandbox']>,
    approval: NonNullable<SessionModeSpec['approval']>,
  ): string | undefined
}

/**
 * Session-mode roster (main's `sessionModes` / `rebuildSessionModes`).
 *
 * opencode CLI alignment: the Shift+Tab cycle contains only the configured/
 * default modes (Build <-> Plan); runtime permission presets are NOT appended
 * to the cycle and remain available through `/permission`. The live modes
 * array keeps the same identity across rebuilds, and the mounted permission
 * registry is still read for canonical preset names.
 */
export function createPermissionModeRoster(
  ctx: Context,
  deps: {
    configuredModes: readonly SessionModeSpec[]
    agent: () => Agent
    warn?: (message: string) => void
  },
): PermissionModeRoster {
  // Mutated in place: a consumer that captured this array keeps observing the
  // live roster across rebuilds (see the interface contract).
  const modes: SessionModeSpec[] = [...deps.configuredModes]

  const bundlesOf = (): readonly PermissionPresetBundle[] => {
    let service: unknown
    try {
      service = ctx.get('permissionPresets')
    } catch {
      return []
    }
    return service === undefined ? [] : permissionBundlesFromService(service)
  }

  const canonicalFor = (
    sandbox: NonNullable<SessionModeSpec['sandbox']>,
    approval: NonNullable<SessionModeSpec['approval']>,
  ): string | undefined => canonicalPresetFor(sandbox, approval, bundlesOf())

  const rebuild = (_target: Agent): void => {
    modes.length = 0
    for (const spec of deps.configuredModes) modes.push(spec)
  }

  // Main rebuilds once at construction, before the roster is first read.
  rebuild(deps.agent())

  return { modes, rebuild, readSnapshot: target => readRuntimePermissionSnapshot(ctx, target), canonicalFor }
}
