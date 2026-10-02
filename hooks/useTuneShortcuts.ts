'use client'

import { useEffect, useMemo, useRef } from 'react'

export type TuneShortcutGroup = 'tabs' | 'actions' | 'help'

/** A shortcut described as data so help overlays never duplicate the key list. */
export interface TuneShortcut {
  id: string
  group: TuneShortcutGroup
  /** Short human label, e.g. "Tires" or "Generate tune". */
  label: string
  /** Display chips for the key combination, e.g. ["Alt", "1"]. */
  keys: string[]
  description: string
  /** Marks the currently active tab (tab group only). */
  active?: boolean
}

/** A registry entry paired with the runtime behaviour that implements it. */
export interface TuneShortcutBinding extends TuneShortcut {
  match: (_event: KeyboardEvent) => boolean
  run: () => void
  preventDefault?: boolean
}

export interface UseTuneShortcutsOptions {
  /** Tab labels in display order. Index 0 -> Alt+1 ... index 9 -> Alt+0. */
  tabs: readonly string[]
  activeTab?: string
  onSelectTab: (_tab: string) => void
  onGenerate?: () => void
  onSave?: () => void
  /** Toggle the shortcut help overlay. */
  onShowHelp?: () => void
  /** Set false to disable every binding (e.g. when another screen is active). */
  enabled?: boolean
}

export interface UseTuneShortcutsResult {
  /** Full registry, tab entries included. Pass straight into the help overlay. */
  shortcuts: TuneShortcut[]
  /** Bindings in evaluation order. */
  bindings: TuneShortcutBinding[]
}

const isTypingTarget = (target: EventTarget | null): boolean => {
  const element = target as HTMLElement | null
  if (!element || typeof element !== 'object') return false
  if (element.isContentEditable) return true
  const tag = (element.tagName || '').toUpperCase()
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
}

/**
 * Plain-key bindings are suppressed while the user is typing so a literal "?"
 * never opens the help overlay. Modifier bindings and Escape still fire,
 * which is what makes Ctrl+S work from inside a text field.
 */
const shouldIgnoreEvent = (event: KeyboardEvent): boolean => {
  if (event.key === 'Escape') return false
  if (event.altKey || event.ctrlKey || event.metaKey) return false
  return isTypingTarget(event.target)
}

const hasCommandModifier = (event: KeyboardEvent): boolean => event.ctrlKey || event.metaKey

const TAB_KEY_SLOTS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']

/**
 * Static registry for the non-tab bindings. Tab bindings are generated at
 * runtime because they depend on the caller's tab list, so this export is the
 * single source of truth for every non-tab key.
 */
export const TUNE_SHORTCUTS: TuneShortcut[] = [
  {
    id: 'generate',
    group: 'actions',
    label: 'Generate tune',
    keys: ['Ctrl', 'Enter'],
    description: 'Build the tune from the current input and open the output screen.'
  },
  {
    id: 'save',
    group: 'actions',
    label: 'Save tune',
    keys: ['Ctrl', 'S'],
    description: 'Save the current tune to your library.'
  },
  {
    id: 'help',
    group: 'help',
    label: 'Show / hide shortcuts',
    keys: ['?'],
    description: 'Open or close this keyboard shortcut reference.'
  },
  {
    id: 'escape',
    group: 'help',
    label: 'Close overlay',
    keys: ['Esc'],
    description: 'Dismiss the shortcut help or any open dialog.'
  }
]

function createTabBindings(
  tabs: readonly string[],
  activeTab: string | undefined,
  selectTab: (_tab: string) => void
): TuneShortcutBinding[] {
  return tabs.slice(0, TAB_KEY_SLOTS.length).map((tab, index) => ({
    id: 'tab-' + tab,
    group: 'tabs' as const,
    label: tab,
    keys: ['Alt', TAB_KEY_SLOTS[index]],
    description: 'Switch to the ' + tab + ' tune page.',
    active: tab === activeTab,
    // AltGr also sets ctrlKey, so the command-modifier check rejects it.
    match: (event: KeyboardEvent) =>
      event.altKey && !hasCommandModifier(event) && event.key === TAB_KEY_SLOTS[index],
    run: () => selectTab(tab),
    preventDefault: true
  }))
}

/**
 * Window-level keyboard shortcuts for the TuneForge tune section.
 *
 * Everything is supplied as callbacks so the hook stays decoupled from app
 * state and is testable in isolation.
 */
export default function useTuneShortcuts({
  tabs,
  activeTab,
  onSelectTab,
  onGenerate,
  onSave,
  onShowHelp,
  enabled = true
}: UseTuneShortcutsOptions): UseTuneShortcutsResult {
  // Callbacks are usually re-created on every render. Mirroring them into a ref
  // keeps the effect dependencies limited to the tab list and the active tab, so
  // the window listener is not torn down and re-added on every render (which
  // would drop keystrokes and fire react-hooks/exhaustive-deps warnings). The
  // listener always reads the latest callbacks through the ref.
  const callbacksRef = useRef({ onSelectTab, onGenerate, onSave, onShowHelp })
  callbacksRef.current = { onSelectTab, onGenerate, onSave, onShowHelp }

  const bindings = useMemo<TuneShortcutBinding[]>(() => {
    const tabBindings = createTabBindings(tabs, activeTab, (tab) => callbacksRef.current.onSelectTab(tab))

    const actionBindings: TuneShortcutBinding[] = [
      {
        ...TUNE_SHORTCUTS[0],
        match: (event: KeyboardEvent) => hasCommandModifier(event) && event.key === 'Enter',
        run: () => callbacksRef.current.onGenerate?.(),
        preventDefault: true
      },
      {
        ...TUNE_SHORTCUTS[1],
        match: (event: KeyboardEvent) => hasCommandModifier(event) && event.key.toLowerCase() === 's',
        run: () => callbacksRef.current.onSave?.(),
        preventDefault: true
      },
      {
        ...TUNE_SHORTCUTS[2],
        match: (event: KeyboardEvent) => !hasCommandModifier(event) && event.key === '?',
        run: () => callbacksRef.current.onShowHelp?.()
      },
      {
        ...TUNE_SHORTCUTS[3],
        match: (event: KeyboardEvent) => event.key === 'Escape',
        run: () => callbacksRef.current.onShowHelp?.()
      }
    ]

    return [...tabBindings, ...actionBindings]
  }, [tabs, activeTab])

  const shortcuts = useMemo<TuneShortcut[]>(
    () =>
      bindings.map((binding) => ({
        id: binding.id,
        group: binding.group,
        label: binding.label,
        keys: binding.keys,
        description: binding.description,
        active: binding.active
      })),
    [bindings]
  )

  useEffect(() => {
    if (!enabled) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return
      if (shouldIgnoreEvent(event)) return

      for (const binding of bindings) {
        if (!binding.match(event)) continue
        if (binding.preventDefault) event.preventDefault()
        binding.run()
        return
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [enabled, bindings])

  return { shortcuts, bindings }
}