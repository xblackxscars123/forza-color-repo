'use client'

import { useCallback, useEffect, useMemo, useRef } from 'react'
import { TUNE_SHORTCUTS, type TuneShortcut, type TuneShortcutGroup } from '../../../hooks/useTuneShortcuts'

export interface ShortcutHelpProps {
  isOpen: boolean
  onClose: () => void
  /** Defaults to TUNE_SHORTCUTS plus the tab bindings reported by useTuneShortcuts. */
  shortcuts?: TuneShortcut[]
}

const C = {
  bg: 'var(--tl-bg, #0d1117)',
  surface: 'var(--tl-surface, #161b22)',
  border: 'var(--tl-border, #2b3644)',
  accent: 'var(--tl-green, #00ff85)',
  text: 'var(--tl-text, #e6edf3)',
  muted: 'var(--tl-muted, #9aa7b4)',
  dim: 'var(--tl-dim, #6b7887)',
  fCond: "'Barlow Condensed',sans-serif",
  fBody: "'Barlow',sans-serif",
  fMono: "'Share Tech Mono',monospace"
}

const GROUP_ORDER: TuneShortcutGroup[] = ['tabs', 'actions', 'help']

const GROUP_TITLES: Record<TuneShortcutGroup, string> = {
  tabs: 'Tune Pages',
  actions: 'Actions',
  help: 'Help'
}

const BACKDROP: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(0,0,0,0.72)',
  backdropFilter: 'blur(6px)',
  zIndex: 200,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 12
}

const MODAL: React.CSSProperties = {
  background: C.surface,
  border: '1px solid ' + C.border,
  borderRadius: 14,
  width: '100%',
  maxWidth: 560,
  maxHeight: '88vh',
  overflowY: 'auto',
  boxShadow: '0 20px 60px rgba(0,0,0,0.55)',
  fontFamily: C.fBody,
  color: C.text
}

const KBD: React.CSSProperties = {
  display: 'inline-block',
  padding: '2px 7px',
  borderRadius: 6,
  border: '1px solid ' + C.border,
  background: C.bg,
  color: C.text,
  fontFamily: C.fMono,
  fontSize: 11,
  lineHeight: 1.6,
  fontWeight: 600,
  whiteSpace: 'nowrap'
}

export default function ShortcutHelp({ isOpen, onClose, shortcuts }: ShortcutHelpProps) {
  const closeRef = useRef<HTMLButtonElement | null>(null)

  const registry = shortcuts && shortcuts.length > 0 ? shortcuts : TUNE_SHORTCUTS

  const groups = useMemo(
    () =>
      GROUP_ORDER.map((group) => ({
        group,
        title: GROUP_TITLES[group],
        entries: registry.filter((entry) => entry.group === group)
      })).filter((section) => section.entries.length > 0),
    [registry]
  )

  useEffect(() => {
    if (isOpen) closeRef.current?.focus()
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  const handleBackdrop = useCallback(() => {
    onClose()
  }, [onClose])

  if (!isOpen) return null

  return (
    <div style={BACKDROP} onClick={handleBackdrop} role="presentation">
      <div
        style={MODAL}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tune-shortcut-help-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            padding: '14px 18px',
            borderBottom: '1px solid ' + C.border
          }}
        >
          <h2
            id="tune-shortcut-help-title"
            style={{
              margin: 0,
              fontFamily: C.fCond,
              fontSize: 18,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: C.text
            }}
          >
            Keyboard Shortcuts
          </h2>
          <button
            ref={closeRef}
            type="button"
            aria-label="Close keyboard shortcuts"
            onClick={onClose}
            style={{
              cursor: 'pointer',
              background: 'transparent',
              border: '1px solid ' + C.border,
              borderRadius: 8,
              color: C.muted,
              fontFamily: C.fMono,
              fontSize: 14,
              width: 30,
              height: 30,
              lineHeight: 1,
              flexShrink: 0
            }}
          >
            &times;
          </button>
        </div>

        <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 18 }}>
          {groups.map((section) => (
            <section key={section.group}>
              <h3
                style={{
                  margin: '0 0 8px',
                  fontFamily: C.fMono,
                  fontSize: 10,
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: C.muted,
                  fontWeight: 600
                }}
              >
                {section.title}
              </h3>
              <ul
                style={{
                  listStyle: 'none',
                  margin: 0,
                  padding: 0,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: 8
                }}
              >
                {section.entries.map((entry) => (
                  <li
                    key={entry.id}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: 10,
                      padding: '8px 10px',
                      borderRadius: 8,
                      border: '1px solid ' + (entry.active ? C.accent : C.border),
                      background: entry.active ? C.bg : 'transparent'
                    }}
                  >
                    <span style={{ minWidth: 0 }}>
                      <span
                        style={{
                          display: 'block',
                          fontFamily: C.fBody,
                          fontSize: 13,
                          lineHeight: 1.4,
                          color: entry.active ? C.accent : C.text
                        }}
                      >
                        {entry.label}
                      </span>
                      <span
                        style={{
                          display: 'block',
                          fontFamily: C.fMono,
                          fontSize: 10,
                          lineHeight: 1.5,
                          color: C.dim
                        }}
                      >
                        {entry.description}
                      </span>
                    </span>
                    <span style={{ display: 'flex', gap: 4, flexShrink: 0, paddingTop: 1 }}>
                      {entry.keys.map((key) => (
                        <kbd key={key} style={KBD}>
                          {key}
                        </kbd>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}

          <p style={{ margin: 0, fontFamily: C.fMono, fontSize: 10, lineHeight: 1.6, color: C.dim }}>
            Shortcuts are ignored while typing in a text field, except the Ctrl combinations and Escape.
          </p>
        </div>
      </div>
    </div>
  )
}