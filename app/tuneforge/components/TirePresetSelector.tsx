'use client'

import { useMemo, useState } from 'react'
import type { TirePreset } from '../../../lib/utils/tirePresets'
import { formatTirePressure } from '@/lib/utils/pressureUnits'

export interface TirePresetSelectorAppState {
  tuneType?: string
  [key: string]: unknown
}

export interface TirePresetSelectorProps {
  appState: TirePresetSelectorAppState | null | undefined
  presets: TirePreset[]
  onApply: (preset: TirePreset) => void
  onSaveCurrent: () => void
  onDelete?: (preset: TirePreset) => void
  pressureUnit?: 'psi' | 'bar'
}

const C = {
  bg: 'var(--tl-bg)',
  surface: 'var(--tl-surface)',
  accent: 'var(--tl-accent, var(--tl-green))',
  border: 'var(--tl-border)',
  text: 'var(--tl-text)',
  muted: 'var(--tl-muted)',
  dim: 'var(--tl-dim)',
  danger: 'var(--tl-red, #ff4d4d)',
  fMono: "'Share Tech Mono', monospace",
  fBody: "'Barlow', sans-serif",
  fCond: "'Barlow Condensed', sans-serif"
}

const PANEL: React.CSSProperties = {
  background: C.surface,
  border: '1px solid ' + C.border,
  borderRadius: 12,
  padding: 16
}

const GENERAL_TUNE_TYPE = 'general'

// Built-in presets are seeded into IndexedDB without a flag, so they are matched by
// signature to keep the delete action on user-created presets only.
const BUILT_IN_SIGNATURES = new Set([
  'track|sport',
  'drift|drift',
  'drag|drag',
  'wet|rain',
  'rally|rally',
  'off-road|offroad'
])

function signature(preset: TirePreset): string {
  return preset.name.trim().toLowerCase() + '|' + preset.compound.trim().toLowerCase()
}

function isBuiltIn(preset: TirePreset): boolean {
  return BUILT_IN_SIGNATURES.has(signature(preset))
}

function normalize(value: string | undefined | null): string {
  return (value || '').trim().toLowerCase()
}

function matchesTuneType(preset: TirePreset, tuneType: string): boolean {
  const presetType = normalize(preset.tuneType)
  if (!presetType || presetType === GENERAL_TUNE_TYPE) return true
  if (!tuneType) return true
  return presetType === tuneType
}

function formatTemp(value: number): string {
  if (!Number.isFinite(value)) return '--'
  return Math.round(value) + ' F'
}

function btnStyle(primary: boolean, danger: boolean): React.CSSProperties {
  return {
    cursor: 'pointer',
    border: primary ? 'none' : '1px solid ' + (danger ? C.danger : C.border),
    borderRadius: 8,
    padding: '6px 12px',
    fontFamily: C.fMono,
    fontSize: 11,
    letterSpacing: '0.05em',
    fontWeight: 600,
    color: primary ? C.bg : danger ? C.danger : C.text,
    background: primary ? C.accent : 'transparent',
    transition: 'all 0.2s ease'
  }
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        background: C.bg,
        border: '1px solid ' + C.border,
        borderRadius: 8,
        padding: '6px 8px',
        fontFamily: C.fMono
      }}
    >
      <div
        style={{
          fontSize: 9,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          color: C.muted,
          marginBottom: 3
        }}
      >
        {label}
      </div>
      <div style={{ color: C.text, fontSize: 12 }}>{value}</div>
    </div>
  )
}

interface PresetCardProps {
  preset: TirePreset
  unit: 'psi' | 'bar'
  canDelete: boolean
  onApply: (preset: TirePreset) => void
  onDelete: ((preset: TirePreset) => void) | undefined
}

function PresetCard({ preset, unit, canDelete, onApply, onDelete }: PresetCardProps) {
  const tuneType = normalize(preset.tuneType) || GENERAL_TUNE_TYPE
  const isGeneral = tuneType === GENERAL_TUNE_TYPE

  return (
    <div
      style={{
        background: C.bg,
        border: '1px solid ' + C.border,
        borderRadius: 10,
        padding: 12,
        display: 'flex',
        flexDirection: 'column',
        gap: 10
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: 8
        }}
      >
        <div style={{ fontFamily: C.fCond, fontSize: 15, color: C.text }}>{preset.name}</div>
        <div
          style={{
            fontFamily: C.fMono,
            fontSize: 9,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: isGeneral ? C.dim : C.accent,
            border: '1px solid ' + (isGeneral ? C.border : C.accent),
            borderRadius: 999,
            padding: '2px 8px',
            whiteSpace: 'nowrap'
          }}
        >
          {isGeneral ? 'General' : preset.tuneType}
        </div>
      </div>

      <div style={{ fontFamily: C.fMono, fontSize: 12, color: C.muted }}>
        Compound <span style={{ color: C.text }}>{preset.compound}</span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: 8
        }}
      >
        <Stat label={'Front ' + unit} value={formatTirePressure(preset.frontPressure, unit)} />
        <Stat label={'Rear ' + unit} value={formatTirePressure(preset.rearPressure, unit)} />
        <Stat label="Front Target" value={formatTemp(preset.frontTempTarget)} />
        <Stat label="Rear Target" value={formatTemp(preset.rearTempTarget)} />
      </div>

      {preset.notes && (
        <p style={{ margin: 0, fontSize: 11, lineHeight: 1.5, color: C.dim }}>{preset.notes}</p>
      )}

      <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
        <button
          type="button"
          style={btnStyle(true, false)}
          onClick={() => onApply(preset)}
          aria-label={'Apply preset ' + preset.name}
        >
          Apply
        </button>
        {canDelete && onDelete && (
          <button
            type="button"
            style={btnStyle(false, true)}
            onClick={() => onDelete(preset)}
            aria-label={'Delete preset ' + preset.name}
          >
            Delete
          </button>
        )}
      </div>
    </div>
  )
}

export default function TirePresetSelector({
  appState,
  presets,
  onApply,
  onSaveCurrent,
  onDelete,
  pressureUnit = 'psi'
}: TirePresetSelectorProps) {
  const [query, setQuery] = useState('')
  const [confirmingId, setConfirmingId] = useState<string | null>(null)

  const tuneType = normalize(appState?.tuneType)

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase()
    return presets
      .filter((preset) => matchesTuneType(preset, tuneType))
      .filter((preset) => {
        if (!term) return true
        return (
          preset.name.toLowerCase().includes(term) ||
          preset.compound.toLowerCase().includes(term)
        )
      })
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [presets, tuneType, query])

  const canDelete = onDelete !== undefined

  const handleDelete = (preset: TirePreset) => {
    if (confirmingId !== preset.id) {
      setConfirmingId(preset.id)
      return
    }
    setConfirmingId(null)
    onDelete?.(preset)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, fontFamily: C.fBody }}>
      <section style={PANEL}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
            marginBottom: 12
          }}
        >
          <h3 style={{ margin: 0, fontFamily: C.fCond, fontSize: 15, color: C.text }}>
            Tire Presets
          </h3>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter presets"
              aria-label="Filter presets"
              style={{
                background: C.bg,
                border: '1px solid ' + C.border,
                borderRadius: 8,
                color: C.text,
                fontFamily: C.fMono,
                fontSize: 11,
                padding: '6px 10px',
                minWidth: 160
              }}
            />
            <button type="button" style={btnStyle(false, false)} onClick={onSaveCurrent}>
              Save Current
            </button>
          </div>
        </div>

        <p
          style={{
            margin: 0,
            fontFamily: C.fMono,
            fontSize: 10,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: C.dim
          }}
        >
          Showing presets for {tuneType || 'all tune types'} plus general presets
        </p>

        {visible.length === 0 ? (
          <p style={{ margin: '14px 0 0', fontSize: 12, color: C.dim }}>
            No presets match this tune type. Save your current setup to create one.
          </p>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: 12,
              marginTop: 14
            }}
          >
            {visible.map((preset) => (
              <PresetCard
                key={preset.id}
                preset={preset}
                unit={pressureUnit}
                canDelete={canDelete && !isBuiltIn(preset)}
                onApply={onApply}
                onDelete={canDelete ? handleDelete : undefined}
              />
            ))}
          </div>
        )}

        {confirmingId && (
          <p style={{ margin: '12px 0 0', fontSize: 11, color: C.danger, fontFamily: C.fMono }}>
            Click Delete again to confirm.
          </p>
        )}
      </section>
    </div>
  )
}