import React from 'react'
import { Box, Text } from '../ui.js'
import { POINTER } from '../terminal-utils/figures.js'
import { useOverlayListRows } from '../components/OverlayAbove.js'
import { filterOverlayItems, type OpencodeOverlayState } from './state.js'

/**
 * Renders the active opencode-style picker/dialog/message inside the prompt
 * slot. Keys are handled by Chat's global listener; this component is pure
 * presentation so the same state can be exercised in isolation.
 */
export function OpencodeOverlay({ overlay }: { overlay: OpencodeOverlayState }): React.ReactNode {
  const filtered = filterOverlayItems(overlay)
  const safeIndex = filtered.length === 0 ? 0 : Math.max(0, Math.min(overlay.index, filtered.length - 1))
  const hasField = overlay.searchable || overlay.inputOnly
  const frameRows =
    1 // marginTop
    + 2 // rounded border rows
    + 1 // title
    + (overlay.subtitle === undefined ? 0 : 1)
    + (hasField ? 1 : 0)
    + overlay.lines.length
    + (filtered.length === 0 && overlay.emptyText !== undefined ? 1 : 0)
    + 1 // hint
  const budgetRows = useOverlayListRows(frameRows)
  const maxRows = Math.max(2, Math.min(10, budgetRows))
  const start = Math.max(0, Math.min(safeIndex - Math.floor(maxRows / 2), Math.max(0, filtered.length - maxRows)))
  const visible = filtered.slice(start, start + maxRows)
  const textField = overlay.inputOnly ? overlay.input : overlay.query

  return (
    <Box
      flexDirection="column"
      width="100%"
      borderStyle="round"
      borderColor="accent"
      paddingX={1}
      marginTop={1}
    >
      <Box flexDirection="row">
        <Text bold color="accent">{overlay.title}</Text>
        <Box flexGrow={1} />
        {overlay.searchable && (
          <Text dimColor>{overlay.inputOnly ? '' : `Search ${overlay.title.toLowerCase()}`}</Text>
        )}
      </Box>
      {overlay.subtitle !== undefined && (
        <Text dimColor wrap="truncate-end">{overlay.subtitle}</Text>
      )}
      {(overlay.searchable || overlay.inputOnly) && (
        <Box marginTop={0}>
          <Text color="accent">{'> '}</Text>
          {textField.length === 0 && overlay.placeholder !== undefined
            ? <Text dimColor>{overlay.placeholder}</Text>
            : <Text>{textField}</Text>}
          <Text color="accent">{'▏'}</Text>
        </Box>
      )}
      {overlay.lines.map((line, index) => (
        <Text key={index} wrap="truncate-end">{line}</Text>
      ))}
      {filtered.length === 0 && overlay.emptyText !== undefined && (
        <Text dimColor>{overlay.emptyText}</Text>
      )}
      {visible.map((item, offset) => {
        const absolute = start + offset
        const selected = absolute === safeIndex
        return (
          <Box key={item.id} flexDirection="row">
            <Text color={selected ? 'accent' : undefined} bold={selected}>
              {selected ? `${POINTER} ` : '  '}
              {item.label}
            </Text>
            {item.description !== undefined && (
              <Text dimColor wrap="truncate-end">{`  ${item.description}`}</Text>
            )}
          </Box>
        )
      })}
      {filtered.length > visible.length && (
        <Text dimColor>{`${start + 1}-${start + visible.length} of ${filtered.length}`}</Text>
      )}
      <Text dimColor wrap="truncate-end">
        {overlay.hint ?? (overlay.inputOnly
          ? 'Enter submit · Esc cancel'
          : '↑/↓ select · Enter confirm · Esc close')}
      </Text>
    </Box>
  )
}
