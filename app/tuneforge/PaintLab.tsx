'use client'

import React, { useState, useEffect, useCallback, useRef, Component } from "react"

// ─── PAINTLAB COMPONENTS ──────────────────────────────────────────────────────
// Ported from tunelab for FH6 paint editing

// Theme constants (copied from page.tsx for self-contained module)
const C = {
  bg: "var(--tl-bg)",
  surface: "var(--tl-surface)",
  card: "var(--tl-card)",
  border: "var(--tl-border)",
  accent: "var(--tl-green)",
  accentLo: "rgba(0,255,133,0.08)",
  accentMed: "rgba(0,255,133,0.15)",
  accentHi: "rgba(0,255,133,0.25)",
  text: "var(--tl-text)",
  muted: "var(--tl-muted)",
  dim: "var(--tl-dim)",
  green: "var(--tl-green)",
  amber: "var(--tl-amber)",
  red: "var(--tl-red)",
  gold: "var(--tl-amber)",
  ice2: "var(--tl-ice2)",
  fCond: "'Barlow Condensed',sans-serif",
  fBody: "'Barlow',sans-serif",
  fMono: "'Share Tech Mono',monospace",
}

const S = {
  card: {
    background: `linear-gradient(135deg, ${C.card} 0%, rgba(26,31,38,0.8) 100%)`,
    border: `1px solid ${C.border}`,
    borderRadius: 12,
    backdropFilter: 'blur(10px)',
    boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
  },
  label: {
    fontFamily: C.fMono,
    fontSize: 10,
    color: C.muted,
    letterSpacing: "0.2em",
    textTransform: "uppercase",
    marginBottom: 8,
    display: "block",
    fontWeight: 600
  },
  btn: {
    cursor: "pointer",
    border: "none",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: 'all 0.2s ease'
  },
  primaryBtn: {
    padding: "10px 20px",
    background: `linear-gradient(135deg, ${C.accent} 0%, rgba(0,255,133,0.8) 100%)`,
    color: C.bg,
    borderRadius: 8,
    fontWeight: 700,
    fontSize: 13,
    letterSpacing: "0.05em",
    boxShadow: `0 4px 15px ${C.accent}40`,
    transition: 'all 0.2s ease'
  },
  secondaryBtn: {
    padding: "10px 20px",
    background: C.accentLo,
    border: `1px solid ${C.accent}50`,
    color: C.accent,
    borderRadius: 8,
    fontWeight: 600,
    fontSize: 13,
    letterSpacing: "0.05em",
    transition: 'all 0.2s ease'
  },
  input: {
    background: C.surface,
    border: `1px solid ${C.border}`,
    borderRadius: 8,
    padding: "10px 14px",
    color: C.text,
    fontSize: 14,
    outline: "none",
    transition: 'all 0.2s ease'
  },
}

function getThemeStyle(isDarkMode: boolean) {
  if (isDarkMode) {
    return `
  :root {
    --tl-bg: #0a0c0f;
    --tl-surface: #14181d;
    --tl-card: #1a1f26;
    --tl-border: #283038;
    --tl-text: #eaf2f7;
    --tl-muted: #8899aa;
    --tl-dim: #556270;
    --tl-green: #00ff85;
    --tl-amber: #ffb020;
    --tl-red: #ff4d4d;
    --tl-ice2: #a8bec8;
  }
  * { box-sizing: border-box; }
  html, body { background: var(--tl-bg); margin: 0; height: 100%; }
  select, input, textarea { color-scheme: dark; }
  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { background: var(--tl-bg); }
  ::-webkit-scrollbar-thumb { background: var(--tl-border); border-radius: 3px; }
  ::-webkit-scrollbar-thumb:hover { background: var(--tl-muted); }
  
  @keyframes pulse { 
    0%,100%{opacity:1;box-shadow:0 0 8px var(--tl-green)} 
    50%{opacity:0.6;box-shadow:0 0 3px var(--tl-green)} 
  }
  
  @keyframes re-fade-in { 
    from{opacity:0;transform:translateY(6px)} 
    to{opacity:1;transform:translateY(0)} 
  }
  
  @keyframes slideIn {
    from{opacity:0;transform:translateX(-10px)} 
    to{opacity:1;transform:translateX(0)} 
  }
  
  @keyframes glow {
    0%,100%{box-shadow:0 0 5px var(--tl-green)} 
    50%{box-shadow:0 0 15px var(--tl-green),0 0 25px rgba(0,255,133,0.3)} 
  }
  
  @keyframes shimmer {
    0%{background-position:-200% 0} 
    100%{background-position:200% 0} 
  }
  
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  
  input[type=range] { 
    accent-color: var(--tl-accent, var(--tl-green));
    cursor: pointer;
  }
  
  input[type=range]::-webkit-slider-thumb {
    appearance: none;
    width: 16px;
    height: 16px;
    background: var(--tl-green);
    border-radius: 50%;
    cursor: pointer;
    box-shadow: 0 0 8px var(--tl-green);
    transition: all 0.2s;
  }
  
  input[type=range]::-webkit-slider-thumb:hover {
    transform: scale(1.2);
    box-shadow: 0 0 12px var(--tl-green);
  }
  `
  }
  return `
  :root {
    --tl-bg: #f5f5f5;
    --tl-surface: #ffffff;
    --tl-card: #ffffff;
    --tl-border: #e0e0e0;
    --tl-text: #1a1a1a;
    --tl-muted: #666666;
    --tl-dim: #999999;
    --tl-green: #00c853;
    --tl-amber: #ff9800;
    --tl-red: #f44336;
    --tl-ice2: #607d8b;
  }
  * { box-sizing: border-box; }
  html, body { background: var(--tl-bg); margin: 0; height: 100%; }
  select, input, textarea { color-scheme: light; }
  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { background: var(--tl-bg); }
  ::-webkit-scrollbar-thumb { background: var(--tl-border); border-radius: 3px; }
  ::-webkit-scrollbar-thumb:hover { background: var(--tl-muted); }
  
  @keyframes pulse { 
    0%,100%{opacity:1;box-shadow:0 0 8px var(--tl-green)} 
    50%{opacity:0.6;box-shadow:0 0 3px var(--tl-green)} 
  }
  
  @keyframes re-fade-in { 
    from{opacity:0;transform:translateY(6px)} 
    to{opacity:1;transform:translateY(0)} 
  }
  
  @keyframes slideIn {
    from{opacity:0;transform:translateX(-10px)} 
    to{opacity:1;transform:translateX(0)} 
  }
  
  @keyframes glow {
    0%,100%{box-shadow:0 0 5px var(--tl-green)} 
    50%{box-shadow:0 0 15px var(--tl-green),0 0 25px rgba(0,255,133,0.3)} 
  }
  
  @keyframes shimmer {
    0%{background-position:-200% 0} 
    100%{background-position:200% 0} 
  }
  
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  
  input[type=range] { 
    accent-color: var(--tl-accent, var(--tl-green));
    cursor: pointer;
  }
  
  input[type=range]::-webkit-slider-thumb {
    appearance: none;
    width: 16px;
    height: 16px;
    background: var(--tl-green);
    border-radius: 50%;
    cursor: pointer;
    box-shadow: 0 0 8px var(--tl-green);
    transition: all 0.2s;
  }
  
  input[type=range]::-webkit-slider-thumb:hover {
    transform: scale(1.2);
    box-shadow: 0 0 12px var(--tl-green);
  }
  `
}

interface PaintLabScreenProps {
  onBack: () => void;
  accentColor: string;
  isDarkMode: boolean;
}

class PaintLabErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  state = { hasError: false, error: null }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  componentDidCatch(e: Error) {
    console.error("PaintLab error:", e)
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback
    }
    return this.props.children
  }
}

// Convert standard HEX/RGB to Forza Horizon 5 sub-tick HSB
function hexToForzaHSB(hex: string): { h: string; s: string; b: string } {
  const cleanHex = hex.replace(/^#/, '')
  const r = parseInt(cleanHex.substring(0, 2), 16) / 255
  const g = parseInt(cleanHex.substring(2, 4), 16) / 255
  const bl = parseInt(cleanHex.substring(4, 6), 16) / 255

  const max = Math.max(r, g, bl)
  const min = Math.min(r, g, bl)
  const diff = max - min

  let h = 0
  if (diff !== 0) {
    if (max === r) h = (g - bl) / diff + (g < bl ? 6 : 0)
    else if (max === g) h = (bl - r) / diff + 2
    else h = (r - g) / diff + 4
    h /= 6
  }
  const s = max === 0 ? 0 : diff / max
  const b = max

  const toSubTick = (v: number) => {
    const n = Math.round(200 * v)
    const valUI = Math.floor(n / 2) / 100
    const tick = n % 2 === 0 ? 'L' : 'R'
    return `${valUI.toFixed(2)}${tick}`
  }

  return { h: toSubTick(h), s: toSubTick(s), b: toSubTick(b) }
}

function hsbToRgb(h: number, s: number, b: number) {
  const c = b * s
  const hp = h * 6
  const x = c * (1 - Math.abs((hp % 2) - 1))
  const m = b - c
  let r = 0, g = 0, bl = 0
  if (hp >= 0 && hp < 1) { r = c; g = x; bl = 0 }
  else if (hp >= 1 && hp < 2) { r = x; g = c; bl = 0 }
  else if (hp >= 2 && hp < 3) { r = 0; g = c; bl = x }
  else if (hp >= 3 && hp < 4) { r = 0; g = x; bl = c }
  else if (hp >= 4 && hp < 5) { r = x; g = 0; bl = c }
  else if (hp >= 5 && hp <= 6) { r = c; g = 0; bl = x }
  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((bl + m) * 255),
  }
}

function ColorPickerCanvas({
  h,
  s,
  b,
  onChange,
  accentColor,
}: {
  h: number
  s: number
  b: number
  onChange: (h: number, s: number, b: number) => void
  accentColor: string
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [mode, setMode] = useState<'hs' | 'hb' | 'sb'>('hs')

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const { width, height } = canvas
    ctx.clearRect(0, 0, width, height)

    if (mode === 'hs') {
      for (let x = 0; x < width; x++) {
        const hue = x / width
        for (let y = 0; y < height; y++) {
          const sat = 1 - y / height
          const rgb = hsbToRgb(hue, sat, b)
          ctx.fillStyle = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`
          ctx.fillRect(x, y, 1, 1)
        }
      }
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(h * width, (1 - s) * height, 8, 0, Math.PI * 2)
      ctx.stroke()
      ctx.strokeStyle = '#000'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(h * width, (1 - s) * height, 8, 0, Math.PI * 2)
      ctx.stroke()
    } else if (mode === 'hb') {
      for (let x = 0; x < width; x++) {
        const hue = x / width
        for (let y = 0; y < height; y++) {
          const bri = 1 - y / height
          const rgb = hsbToRgb(hue, s, bri)
          ctx.fillStyle = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`
          ctx.fillRect(x, y, 1, 1)
        }
      }
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(h * width, (1 - b) * height, 8, 0, Math.PI * 2)
      ctx.stroke()
      ctx.strokeStyle = '#000'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(h * width, (1 - b) * height, 8, 0, Math.PI * 2)
      ctx.stroke()
    } else {
      for (let x = 0; x < width; x++) {
        const sat = x / width
        for (let y = 0; y < height; y++) {
          const bri = 1 - y / height
          const rgb = hsbToRgb(h, sat, bri)
          ctx.fillStyle = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`
          ctx.fillRect(x, y, 1, 1)
        }
      }
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(s * width, (1 - b) * height, 8, 0, Math.PI * 2)
      ctx.stroke()
      ctx.strokeStyle = '#000'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(s * width, (1 - b) * height, 8, 0, Math.PI * 2)
      ctx.stroke()
    }
  }, [mode, h, s, b])

  useEffect(() => {
    draw()
  }, [draw])

  const handleMouse = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height))
    if (mode === 'hs') onChange(x, 1 - y, b)
    else if (mode === 'hb') onChange(x, s, 1 - y)
    else onChange(h, x, 1 - y)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <canvas
        ref={canvasRef}
        width={256}
        height={256}
        style={{ borderRadius: 8, border: `1px solid ${accentColor}40`, cursor: 'crosshair', touchAction: 'none' }}
        onMouseDown={handleMouse}
        onMouseMove={(e) => e.buttons === 1 && handleMouse(e)}
      />
      <div style={{ display: 'flex', gap: 8 }}>
        {(['hs', 'hb', 'sb'] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            style={{
              ...S.btn,
              padding: '6px 12px',
              background: mode === m ? accentColor : C.card,
              border: `1px solid ${mode === m ? accentColor : C.border}`,
              borderRadius: 6,
              color: mode === m ? '#000' : C.text,
              fontSize: 11,
              fontFamily: C.fMono,
            }}
          >
            {m.toUpperCase()}
          </button>
        ))}
      </div>
    </div>
  )
}

function InlineColorBuilder({
  initialHex,
  onSave,
  accentColor,
  isDarkMode,
}: {
  initialHex: string
  onSave: (hex: string, forzaHSB: { h: string; s: string; b: string }) => void
  accentColor: string
  isDarkMode: boolean
}) {
  const [hex, setHex] = useState(initialHex)
  const [h, setH] = useState(0)
  const [s, setS] = useState(0)
  const [b, setB] = useState(0)

  useEffect(() => {
    setHex(initialHex)
  }, [initialHex])

  useEffect(() => {
    const { h: hStr, s: sStr, b: bStr } = hexToForzaHSB(hex)
    const parseSubTick = (str: string) => {
      const val = parseFloat(str)
      const tick = str.slice(-1)
      return val + (tick === 'R' ? 0.005 : 0)
    }
    setH(parseSubTick(hStr))
    setS(parseSubTick(sStr))
    setB(parseSubTick(bStr))
  }, [hex])

  const updateFromHSB = (newH: number, newS: number, newB: number) => {
    setH(newH)
    setS(newS)
    setB(newB)
    const rgb = hsbToRgb(newH, newS, newB)
    const newHex = `#${rgb.r.toString(16).padStart(2, '0')}${rgb.g.toString(16).padStart(2, '0')}${rgb.b.toString(16).padStart(2, '0')}`
    setHex(newHex)
    // Verify round-trip: HEX -> HSB should match input within tolerance
    const verify = hexToForzaHSB(newHex)
    const parseSubTick2 = (str: string) => {
      const val = parseFloat(str)
      const tick = str.slice(-1)
      return val + (tick === 'R' ? 0.005 : 0)
    }
    const hBack = parseSubTick2(verify.h)
    const sBack = parseSubTick2(verify.s)
    const bBack = parseSubTick2(verify.b)
    // If round-trip drift exceeds tolerance, snap back to keep canvas and hex in sync
    if (Math.abs(hBack - newH) > 0.01 || Math.abs(sBack - newS) > 0.01 || Math.abs(bBack - newB) > 0.01) {
      setH(hBack); setS(sBack); setB(bBack)
    }
  }

  const handleHexChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.toUpperCase()
    if (/^#[0-9A-F]{6}$/.test(val)) {
      setHex(val)
    }
  }

  const forzaHSB = hexToForzaHSB(hex)

  return (
    <div style={{ ...S.card, padding: 16, borderRadius: 12 }}>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 280 }}>
          <ColorPickerCanvas
            h={h}
            s={s}
            b={b}
            onChange={updateFromHSB}
            accentColor={accentColor}
          />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minWidth: 200 }}>
          <div>
            <label style={S.label}>HEX</label>
            <input
              type="text"
              value={hex}
              onChange={handleHexChange}
              style={{ ...S.input, width: '100%', fontFamily: C.fMono, textTransform: 'uppercase' }}
              maxLength={7}
            />
          </div>
          <div>
            <label style={S.label}>FORZA HSB</label>
            <div style={{ fontFamily: C.fMono, fontSize: 13, color: C.muted, lineHeight: 2 }}>
              H: {forzaHSB.h} &nbsp; S: {forzaHSB.s} &nbsp; B: {forzaHSB.b}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => onSave(hex, forzaHSB)}
              style={{ ...S.primaryBtn, flex: 1 }}
            >
              Save Color
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function PaintLabScreen({ onBack, accentColor, isDarkMode }: PaintLabScreenProps) {
  const [colors, setColors] = useState<string[]>(() => {
    const saved = localStorage.getItem('tl_paintlab_colors')
    return saved ? JSON.parse(saved) : ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff']
  })
  const [editingIndex, setEditingIndex] = useState<number | null>(null)

  useEffect(() => {
    localStorage.setItem('tl_paintlab_colors', JSON.stringify(colors))
  }, [colors])

  const addColor = (hex: string) => {
    setColors((prev) => [...prev, hex])
  }

  const removeColor = (index: number) => {
    setColors((prev) => prev.filter((_, i) => i !== index))
    setEditingIndex(prev => {
      if (prev === null) return null
      if (prev === index) return null
      return prev > index ? prev - 1 : prev
    })
  }

  return (
    <div style={{ height: '100vh', background: `linear-gradient(135deg, ${C.bg} 0%, #0d1117 100%)`, color: C.text, fontFamily: C.fBody, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <style dangerouslySetInnerHTML={{ __html: getThemeStyle(isDarkMode) }}></style>
      <div style={{ background: `linear-gradient(180deg, ${C.surface} 0%, rgba(20,24,29,0.95) 100%)`, backdropFilter: 'blur(20px)', borderBottom: `1px solid ${C.border}`, padding: `calc(env(safe-area-inset-top, 0px) + 12px) 20px 12px`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0, zIndex: 100, boxShadow: '0 4px 20px rgba(0,0,0,0.3)' }}>
        <button onClick={onBack} style={{ ...S.btn, background: 'transparent', color: accentColor, fontFamily: C.fCond, fontSize: 13, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', gap: 4 }}><span>←</span> Back</button>
        <div style={{ fontFamily: C.fMono, fontSize: 14, fontWeight: 700, color: accentColor, letterSpacing: '0.08em' }}>PAINT LAB</div>
        <div style={{ width: 60 }} />
      </div>
      <div style={{ flex: 1, overflow: 'auto', padding: '16px 18px 140px' }}>
        <div style={{ ...S.card, padding: 16, borderRadius: 12, marginBottom: 16 }}>
          <InlineColorBuilder
            initialHex={editingIndex !== null ? colors[editingIndex] : '#ff0000'}
            onSave={(hex, forzaHSB) => {
              if (editingIndex !== null) {
                setColors((prev) => prev.map((c, i) => (i === editingIndex ? hex : c)))
                setEditingIndex(null)
              } else {
                addColor(hex)
              }
            }}
            accentColor={accentColor}
            isDarkMode={isDarkMode}
          />
        </div>
        <div style={{ ...S.card, padding: 16, borderRadius: 12 }}>
          <div style={{ fontFamily: C.fMono, fontSize: 10, color: accentColor, letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: 12 }}>SAVED COLORS</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: 12 }}>
            {colors.map((color, i) => {
              const hsb = hexToForzaHSB(color)
              return (
                <div key={i} style={{ ...S.card, borderRadius: 8, overflow: 'hidden', cursor: 'pointer', transition: 'transform 0.15s' }} onClick={() => setEditingIndex(i)} onDoubleClick={() => removeColor(i)}>
                  <div style={{ height: 60, background: color }} />
                  <div style={{ padding: 8, fontSize: 10, fontFamily: C.fMono, color: C.muted, textAlign: 'center' }}>
                    {color}<br />H:{hsb.h} S:{hsb.s} B:{hsb.b}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

export { PaintLabErrorBoundary, hexToForzaHSB }