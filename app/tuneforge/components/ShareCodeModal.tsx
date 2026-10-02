'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { encodeShareCode, decodeShareCode } from '../../../lib/utils/shareCode'

export interface ShareCodeModalProps {
  isOpen: boolean
  onClose: () => void
  appState: Record<string, any>
  tunePages: Record<string, any>
  onImportSuccess: (appState: Record<string, any>, tunePages: Record<string, any>) => void
}

type Tab = 'export' | 'import'

const C = {
  bg: 'var(--tl-bg)',
  surface: 'var(--tl-surface)',
  border: 'var(--tl-border)',
  accent: 'var(--tl-green)',
  text: 'var(--tl-text)',
  muted: 'var(--tl-muted)',
  dim: 'var(--tl-dim)',
  amber: 'var(--tl-amber)',
  red: 'var(--tl-red)',
  fCond: "'Barlow Condensed',sans-serif",
  fBody: "'Barlow',sans-serif",
  fMono: "'Share Tech Mono',monospace"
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
  padding: 16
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

const LABEL: React.CSSProperties = {
  display: 'block',
  fontFamily: C.fMono,
  fontSize: 10,
  letterSpacing: '0.2em',
  textTransform: 'uppercase',
  color: C.muted,
  marginBottom: 6,
  fontWeight: 600
}

const MONO_FIELD: React.CSSProperties = {
  width: '100%',
  background: C.bg,
  border: '1px solid ' + C.border,
  borderRadius: 8,
  color: C.text,
  fontFamily: C.fMono,
  fontSize: 12,
  lineHeight: 1.5,
  padding: '10px 12px',
  resize: 'vertical'
}

function btnStyle(primary: boolean, disabled: boolean): React.CSSProperties {
  return {
    cursor: disabled ? 'not-allowed' : 'pointer',
    border: primary ? 'none' : '1px solid ' + C.border,
    borderRadius: 8,
    padding: '8px 16px',
    fontFamily: C.fMono,
    fontSize: 12,
    letterSpacing: '0.05em',
    fontWeight: 600,
    color: primary ? C.bg : C.text,
    background: primary ? C.accent : 'transparent',
    opacity: disabled ? 0.45 : 1,
    transition: 'all 0.2s ease'
  }
}

function summarize(appState: Record<string, any>, tunePages: Record<string, any>) {
  const car = [appState?.make, appState?.model].filter(Boolean).join(' ') || 'Unknown car'
  const pages = Object.keys(tunePages || {}).filter(
    (k) => k.charAt(0) !== '_' && tunePages[k]
  )
  return {
    car,
    tuneType: appState?.tuneId || '—',
    carClass: appState?.carClass || '—',
    pi: appState?.pi === null || appState?.pi === undefined ? '—' : String(appState.pi),
    driveType: appState?.driveType || '—',
    pageCount: pages.length,
    pages
  }
}

export default function ShareCodeModal({
  isOpen,
  onClose,
  appState,
  tunePages,
  onImportSuccess
}: ShareCodeModalProps) {
  const [tab, setTab] = useState<Tab>('export')
  const [input, setInput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<string | null>(null)
  const [preview, setPreview] = useState<{
    appState: Record<string, any>
    tunePages: Record<string, any>
  } | null>(null)
  const closeRef = useRef<HTMLButtonElement | null>(null)
  const statusTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const flash = useCallback((message: string) => {
    setStatus(message)
    if (statusTimer.current) clearTimeout(statusTimer.current)
    statusTimer.current = setTimeout(() => setStatus(null), 2000)
  }, [])

  useEffect(() => {
    return () => {
      if (statusTimer.current) clearTimeout(statusTimer.current)
    }
  }, [])

  useEffect(() => {
    if (isOpen) closeRef.current?.focus()
  }, [isOpen])

  useEffect(() => {
    if (isOpen) return
    setTab('export')
    setInput('')
    setError(null)
    setStatus(null)
    setPreview(null)
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  const code = useMemo(() => {
    if (!isOpen) return ''
    try {
      return encodeShareCode(appState, tunePages)
    } catch {
      return ''
    }
  }, [isOpen, appState, tunePages])

  const exportSummary = useMemo(
    () => summarize(appState || {}, tunePages || {}),
    [appState, tunePages]
  )

  const previewSummary = useMemo(
    () => (preview ? summarize(preview.appState, preview.tunePages) : null),
    [preview]
  )

  const shareUrl = useMemo(() => {
    if (!code || typeof window === 'undefined') return ''
    return window.location.origin + window.location.pathname + '?code=' + encodeURIComponent(code)
  }, [code])

  const copy = useCallback(
    async (text: string, label: string) => {
      if (!text) return
      try {
        await navigator.clipboard.writeText(text)
        flash(label + ' copied')
      } catch {
        setError('Clipboard access denied — select the text and copy manually.')
      }
    },
    [flash]
  )

  const handleDecode = useCallback(() => {
    const raw = input.trim()
    if (!raw) {
      setError('Paste a share code first.')
      setPreview(null)
      return
    }
    try {
      const decoded = decodeShareCode(raw)
      if (!decoded.appState || typeof decoded.appState !== 'object') {
        throw new Error('Missing tune data')
      }
      setPreview({
        appState: decoded.appState as Record<string, any>,
        tunePages: (decoded.tunePages || {}) as Record<string, any>
      })
      setError(null)
    } catch {
      setPreview(null)
      setError('Could not read that share code. Check that it starts with "v1." and was copied in full.')
    }
  }, [input])

  const handleImport = useCallback(() => {
    if (!preview) {
      handleDecode()
      return
    }
    onImportSuccess(preview.appState, preview.tunePages)
    onClose()
  }, [preview, handleDecode, onImportSuccess, onClose])

  if (!isOpen) return null

  return (
    <div style={BACKDROP} onClick={onClose} role="presentation">
      <div
        style={MODAL}
        role="dialog"
        aria-modal="true"
        aria-label="Share tune"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 18px',
            borderBottom: '1px solid ' + C.border
          }}
        >
          <h2
            style={{
              margin: 0,
              fontFamily: C.fCond,
              fontSize: 18,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: C.text
            }}
          >
            Share Tune
          </h2>
          <button
            ref={closeRef}
            type="button"
            aria-label="Close"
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
              lineHeight: 1
            }}
          >
            ×
          </button>
        </div>

        <div
          role="tablist"
          style={{ display: 'flex', padding: '0 18px', borderBottom: '1px solid ' + C.border }}
        >
          {(['export', 'import'] as Tab[]).map((t) => {
            const active = tab === t
            return (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setTab(t)
                  setError(null)
                }}
                style={{
                  cursor: 'pointer',
                  background: 'transparent',
                  border: 'none',
                  borderBottom: '2px solid ' + (active ? C.accent : 'transparent'),
                  padding: '12px 14px',
                  fontFamily: C.fMono,
                  fontSize: 12,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  fontWeight: 600,
                  color: active ? C.accent : C.muted
                }}
              >
                {t}
              </button>
            )
          })}
        </div>

        <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {tab === 'export' ? (
            <>
              <div>
                <label style={LABEL} htmlFor="share-code">
                  Share Code
                </label>
                <textarea
                  id="share-code"
                  readOnly
                  value={code}
                  rows={4}
                  style={{ ...MONO_FIELD, cursor: 'text' }}
                  onFocus={(e) => e.currentTarget.select()}
                />
                <p style={{ margin: '6px 0 0', fontFamily: C.fMono, fontSize: 10, color: C.dim }}>
                  {code.length} characters
                </p>
                <p style={{ margin: '6px 0 0', fontFamily: C.fMono, fontSize: 10, color: C.dim, lineHeight: 1.6 }}>
                  A TuneForge code carries the whole tune; an in-game share code is different and cannot be pasted here.
                </p>
                {code.length > 200 && (
                  <p style={{ margin: '6px 0 0', fontFamily: C.fMono, fontSize: 10, color: C.amber }}>
                    Code exceeds 200 characters — use the share link instead.
                  </p>
                )}
              </div>

              <p style={{ margin: 0, fontFamily: C.fMono, fontSize: 10, color: C.dim, lineHeight: 1.6 }}>
                Exporting: {exportSummary.car} · {exportSummary.tuneType} · {exportSummary.pageCount}{' '}
                tune {exportSummary.pageCount === 1 ? 'page' : 'pages'}
              </p>
            </>
          ) : (
            <>
              <div>
                <label style={LABEL} htmlFor="share-input">
                  Paste Share Code
                </label>
                <textarea
                  id="share-input"
                  value={input}
                  rows={4}
                  placeholder="v1.… (TuneForge code)"
                  onChange={(e) => {
                    setInput(e.target.value)
                    setError(null)
                    setPreview(null)
                  }}
                  style={MONO_FIELD}
                />
              </div>

              <p style={{ margin: '6px 0 0', fontFamily: C.fMono, fontSize: 10, color: C.dim, lineHeight: 1.6 }}>
                Paste a TuneForge code (v1.…). An in-game share code is just a reference and can't be read outside the game.
              </p>
              {error && (
                <p
                  role="alert"
                  style={{
                    margin: 0,
                    padding: '8px 10px',
                    borderRadius: 8,
                    border: '1px solid ' + C.red,
                    background: 'rgba(255,77,77,0.08)',
                    color: C.red,
                    fontFamily: C.fMono,
                    fontSize: 11,
                    lineHeight: 1.5
                  }}
                >
                  {error}
                </p>
              )}

              {previewSummary && (
                <div
                  style={{
                    background: C.bg,
                    border: '1px solid ' + C.border,
                    borderRadius: 10,
                    padding: '10px 12px'
                  }}
                >
                  <div
                    style={{
                      fontFamily: C.fMono,
                      fontSize: 10,
                      letterSpacing: '0.18em',
                      textTransform: 'uppercase',
                      color: C.muted,
                      marginBottom: 8
                    }}
                  >
                    Preview
                  </div>
                  <div style={{ fontFamily: C.fMono, fontSize: 12, lineHeight: 1.8, color: C.text }}>
                    <div>
                      Car: <span style={{ color: C.accent }}>{previewSummary.car}</span>
                    </div>
                    <div>
                      Tune: {previewSummary.tuneType} · {previewSummary.carClass} {previewSummary.pi}PI ·{' '}
                      {previewSummary.driveType}
                    </div>
                    <div>
                      Pages: {previewSummary.pageCount}
                      {previewSummary.pages.length > 0 && ' — ' + previewSummary.pages.join(', ')}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            {tab === 'export' ? (
              <>
                <button
                  type="button"
                  style={btnStyle(true, !code)}
                  disabled={!code}
                  onClick={() => copy(code, 'Share code')}
                >
                  Copy Code
                </button>
                <button
                  type="button"
                  style={btnStyle(false, !shareUrl)}
                  disabled={!shareUrl}
                  onClick={() => copy(shareUrl, 'Share link')}
                >
                  Copy Share Link
                </button>
                <button
                  type="button"
                  style={btnStyle(false, !code)}
                  disabled={!code}
                  onClick={() => {
                    if (typeof navigator !== 'undefined' && navigator.share) {
                      navigator
                        .share({ title: 'TuneForge tune', text: code })
                        .catch(() => {})
                    } else {
                      copy(code, 'Share code')
                    }
                  }}
                >
                  Share…
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  style={btnStyle(false, !input.trim())}
                  disabled={!input.trim()}
                  onClick={handleDecode}
                >
                  Preview
                </button>
                <button
                  type="button"
                  style={btnStyle(true, !preview)}
                  disabled={!preview}
                  onClick={handleImport}
                >
                  Import Tune
                </button>
              </>
            )}

            {status && (
              <span role="status" style={{ fontFamily: C.fMono, fontSize: 11, color: C.accent }}>
                {status}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}