'use client'

import { useEffect, useState, useRef } from 'react'

const SPRAY_COLORS = [
  '#fb923c', '#fbbf24', '#facc15',
  '#38bdf8', '#22d3ee',
  '#4ade80', '#10b981',
]

const SPRAY_DURATION_MS = 3200
const REVEAL_DURATION_MS = 600

export default function SprayPaintLoader() {
  const [isVisible, setIsVisible] = useState(false)
  const [phase, setPhase] = useState<'spray' | 'reveal' | 'done'>('spray')
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animFrameRef = useRef<number>(0)

  useEffect(() => {
    const seen = localStorage.getItem('forza-spray-seen')
    if (!seen) {
      setIsVisible(true)
    }
  }, [])

  useEffect(() => {
    if (!isVisible) return

    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const particles: Array<{
      x: number
      y: number
      vx: number
      vy: number
      size: number
      color: string
      life: number
      maxLife: number
      opacity: number
    }> = []

    const w = canvas.width
    const h = canvas.height

    const startTime = Date.now()

    const createSprayLine = (progress: number) => {
      const sweepX = w * 0.1 + progress * w * 0.8
      const lineY = h * 0.38
      const lineLength = h * 0.18
      const density = 35

      for (let i = 0; i < density; i++) {
        const t = i / density
        const baseY = lineY - lineLength / 2 + t * lineLength
        const spread = 30 + Math.random() * 60
        const x = sweepX + (Math.random() - 0.5) * spread
        const y = baseY + (Math.random() - 0.5) * 20

        particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 1.5,
          vy: (Math.random() - 0.5) * 1.5,
          size: Math.random() * 5 + 1.5,
          color: SPRAY_COLORS[Math.floor(Math.random() * SPRAY_COLORS.length)],
          life: 1,
          maxLife: 1,
          opacity: Math.random() * 0.5 + 0.3,
        })
      }
    }

    const createAccentSpray = (cx: number, cy: number, count = 15) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2
        const dist = Math.random() * 80
        particles.push({
          x: cx + Math.cos(angle) * dist,
          y: cy + Math.sin(angle) * dist,
          vx: Math.cos(angle) * 0.8,
          vy: Math.sin(angle) * 0.8,
          size: Math.random() * 3 + 1,
          color: SPRAY_COLORS[Math.floor(Math.random() * SPRAY_COLORS.length)],
          life: 1,
          maxLife: 1,
          opacity: Math.random() * 0.4 + 0.2,
        })
      }
    }

    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / SPRAY_DURATION_MS, 1)

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      if (progress < 0.85) {
        const sprayProgress = progress / 0.85
        const linesThisFrame = Math.floor(sprayProgress * 12) - Math.floor((progress - 0.05) / 0.85 * 12)
        if (linesThisFrame > 0) {
          for (let i = 0; i < linesThisFrame; i++) {
            createSprayLine(Math.min(sprayProgress + i * 0.02, 1))
          }
        }

        if (progress > 0.3 && progress < 0.35) {
          createAccentSpray(w * 0.15, h * 0.38, 20)
        }
        if (progress > 0.6 && progress < 0.65) {
          createAccentSpray(w * 0.85, h * 0.38, 20)
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.x += p.vx
        p.y += p.vy
        p.vx *= 0.98
        p.vy *= 0.98
        p.life -= 0.008
        p.size *= 0.998

        if (p.life <= 0) {
          particles.splice(i, 1)
          continue
        }

        ctx.save()
        ctx.globalAlpha = Math.max(0, p.life) * p.opacity
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      if (progress >= 1 && particles.length === 0) {
        setPhase('reveal')
        setTimeout(() => {
          setPhase('done')
          setIsVisible(false)
          localStorage.setItem('forza-spray-seen', 'true')
        }, REVEAL_DURATION_MS)
        return
      }

      animFrameRef.current = requestAnimationFrame(animate)
    }

    animFrameRef.current = requestAnimationFrame(animate)

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current)
      }
    }
  }, [isVisible])

  if (!isVisible || phase === 'done') return null

  return (
    <div
      className="fixed inset-0 z-[999999] flex items-center justify-center"
      style={{ background: '#0B0D12' }}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{
          opacity: phase === 'reveal' ? 0 : 1,
          transition: `opacity ${REVEAL_DURATION_MS}ms cubic-bezier(0.4, 0, 0.2, 1)`
        }}
      />

      <div
        className="relative z-10 text-center pointer-events-none px-4"
        style={{
          opacity: phase === 'reveal' ? 1 : 0,
          transform: phase === 'reveal' ? 'translateY(0) scale(1)' : 'translateY(16px) scale(0.96)',
          transition: `all ${REVEAL_DURATION_MS}ms cubic-bezier(0.16, 1, 0.3, 1)`,
        }}
      >
        <h1
          className="text-4xl sm:text-5xl md:text-6xl font-bold mb-3 tracking-tight"
          style={{
            background: 'linear-gradient(135deg, #f97316 0%, #facc15 50%, #0ea5e9 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            filter: 'drop-shadow(0 0 24px rgba(249, 115, 22, 0.25))',
          }}
        >
          FORZA COLOR REPO
        </h1>
        <p
          className="text-base sm:text-lg text-gray-300 max-w-md mx-auto leading-relaxed"
          style={{ textShadow: '0 2px 12px rgba(0, 0, 0, 0.6)' }}
        >
          Paint. Tune. Dominate.
        </p>
      </div>
    </div>
  )
}
