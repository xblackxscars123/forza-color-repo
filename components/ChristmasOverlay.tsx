'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

// Christmas (Dec 24-25). Flip to 'off' to disable or extend the window as needed.
const CHRISTMAS_START_MONTH = 11 // December
const CHRISTMAS_START_DAY = 24
const CHRISTMAS_END_DAY = 25

function isChristmas(date: Date): boolean {
  return (
    date.getMonth() === CHRISTMAS_START_MONTH &&
    date.getDate() >= CHRISTMAS_START_DAY &&
    date.getDate() <= CHRISTMAS_END_DAY
  )
}

type Light = { left: string; top: string; delay: number; hue: number }

const LIGHTS: Light[] = Array.from({ length: 24 }, (_, i) => ({
  left: `${(i * 100) / 23}%`,
  top: `${2 + (i % 6) * 4}%`,
  delay: i * 0.18,
  hue: i % 3 === 0 ? 200 : i % 3 === 1 ? 350 : 45,
}))

const SNOW_COUNT = 90

export default function ChristmasOverlay() {
  const [active, setActive] = useState(false)
  const reduced = useReducedMotion()
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    setActive(isChristmas(new Date()))
  }, [])

  useEffect(() => {
    if (!active || reduced) return
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    canvas.width = w * dpr
    canvas.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    type Flake = { x: number; y: number; r: number; vy: number; vx: number; drift: number; phase: number }
    const flakes: Flake[] = Array.from({ length: SNOW_COUNT }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2.5 + 1,
      vy: Math.random() * 0.8 + 0.4,
      vx: Math.random() * 0.6 - 0.3,
      drift: Math.random() * Math.PI * 2,
      phase: Math.random() * Math.PI * 2,
    }))

    let raf = 0
    const tick = () => {
      ctx.clearRect(0, 0, w, h)
      for (const f of flakes) {
        f.y += f.vy
        f.x += f.vx + Math.sin(f.phase) * 0.3
        f.phase += 0.02
        if (f.y > h + 4) {
          f.y = -4
          f.x = Math.random() * w
        }
        if (f.x < -4) f.x = w + 4
        if (f.x > w + 4) f.x = -4

        ctx.beginPath()
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)'
        ctx.fill()
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    const onResize = () => {
      canvas.width = canvas.clientWidth * dpr
      canvas.height = canvas.clientHeight * dpr
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
    }
  }, [active, reduced])

  if (!active) return null

  return (
    <div
      className="fixed inset-0 z-[999999] pointer-events-none"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Twinkling string lights across the top */}
      <div className="absolute top-0 left-0 right-0 h-[120px] overflow-hidden pointer-events-none">
        <div
          className="absolute top-0 left-0 right-0 h-[3px] opacity-60"
          style={{
            background:
              'linear-gradient(180deg, #7a1f2b 0%, #b8323f 50%, #7a1f2b 100%)',
          }}
        />
        {LIGHTS.map((light, i) => (
          <motion.span
            key={i}
            className="absolute w-[8px] h-[8px] rounded-full"
            style={{
              left: light.left,
              top: light.top,
              background: `hsl(${light.hue} 100% 60%)`,
              boxShadow: `0 0 6px 2px hsl(${light.hue} 100% 60% / 0.9)`,
            }}
            initial={{ opacity: 0.2, scale: 0.6 }}
            animate={{ opacity: [0.2, 1, 0.2], scale: [0.6, 1.2, 0.6] }}
            transition={{
              duration: 1.6,
              repeat: Infinity,
              delay: reduced ? 0 : light.delay,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      {/* Christmas banner */}
      <motion.div
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-10 px-5 py-3 rounded-2xl text-center pointer-events-auto select-none"
        style={{
          background: 'linear-gradient(135deg, #0b1220 0%, #16224a 100%)',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          boxShadow: '0 12px 40px rgba(0, 0, 0, 0.45)',
        }}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: reduced ? 0 : 0.4, ease: 'easeOut' }}
      >
        <span
          className="text-base sm:text-lg font-semibold tracking-wide text-white"
          style={{
            background: 'linear-gradient(90deg, #f87171, #fbbf24, #34d399)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          🎄 Merry Christmas! 🎄
        </span>
        <span className="block mt-1 text-xs text-white/60">
          Wishing you a happy holiday season at Forza Color Repo
        </span>
      </motion.div>
    </div>
  )
}