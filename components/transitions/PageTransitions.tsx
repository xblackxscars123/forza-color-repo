'use client'

import React, { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export type TransitionType = 
  | 'fade' 
  | 'crossfade' 
  | 'soft-fade'
  | 'slide-left'
  | 'slide-right'
  | 'scale'
  | 'blur'
  | 'wipe'
  | 'circle-reveal'
  | 'glitch'

interface TransitionProps {
  isActive: boolean
  onComplete: () => void
  primaryColor?: string
}

export const FadeTransition: React.FC<TransitionProps> = ({
  isActive,
  onComplete
}) => {
  useEffect(() => {
    if (isActive) {
      const timer = setTimeout(onComplete, 400)
      return () => clearTimeout(timer)
    }
  }, [isActive, onComplete])

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          className="fixed inset-0 z-[9999] pointer-events-none bg-black"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.3, 0] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: 'easeInOut', times: [0, 0.5, 1] }}
        />
      )}
    </AnimatePresence>
  )
}

export const CrossfadeTransition: React.FC<TransitionProps> = ({
  isActive,
  onComplete
}) => {
  useEffect(() => {
    if (isActive) {
      const timer = setTimeout(onComplete, 500)
      return () => clearTimeout(timer)
    }
  }, [isActive, onComplete])

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          className="fixed inset-0 z-[9999] pointer-events-none bg-black"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.2, 0.2, 0] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeInOut', times: [0, 0.3, 0.7, 1] }}
        />
      )}
    </AnimatePresence>
  )
}

export const SoftFadeTransition: React.FC<TransitionProps> = ({
  isActive,
  onComplete
}) => {
  useEffect(() => {
    if (isActive) {
      const timer = setTimeout(onComplete, 350)
      return () => clearTimeout(timer)
    }
  }, [isActive, onComplete])

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          className="fixed inset-0 z-[9999] pointer-events-none bg-black"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.15, 0] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: 'easeInOut', times: [0, 0.5, 1] }}
        />
      )}
    </AnimatePresence>
  )
}

export const SlideLeftTransition: React.FC<TransitionProps> = ({
  isActive,
  onComplete
}) => {
  useEffect(() => {
    if (isActive) {
      const timer = setTimeout(onComplete, 500)
      return () => clearTimeout(timer)
    }
  }, [isActive, onComplete])

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          className="fixed inset-0 z-[9999] pointer-events-none bg-black"
          initial={{ x: '-100%' }}
          animate={{ x: ['-100%', '0%', '0%', '100%'] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeInOut', times: [0, 0.4, 0.6, 1] }}
        />
      )}
    </AnimatePresence>
  )
}

export const SlideRightTransition: React.FC<TransitionProps> = ({
  isActive,
  onComplete
}) => {
  useEffect(() => {
    if (isActive) {
      const timer = setTimeout(onComplete, 500)
      return () => clearTimeout(timer)
    }
  }, [isActive, onComplete])

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          className="fixed inset-0 z-[9999] pointer-events-none bg-black"
          initial={{ x: '100%' }}
          animate={{ x: ['100%', '0%', '0%', '-100%'] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeInOut', times: [0, 0.4, 0.6, 1] }}
        />
      )}
    </AnimatePresence>
  )
}

export const ScaleTransition: React.FC<TransitionProps> = ({
  isActive,
  onComplete
}) => {
  useEffect(() => {
    if (isActive) {
      const timer = setTimeout(onComplete, 500)
      return () => clearTimeout(timer)
    }
  }, [isActive, onComplete])

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          className="fixed inset-0 z-[9999] pointer-events-none bg-black"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [0, 1.2, 1], opacity: [0, 0.4, 0] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeInOut', times: [0, 0.6, 1] }}
        />
      )}
    </AnimatePresence>
  )
}

export const BlurTransition: React.FC<TransitionProps> = ({
  isActive,
  onComplete
}) => {
  useEffect(() => {
    if (isActive) {
      const timer = setTimeout(onComplete, 500)
      return () => clearTimeout(timer)
    }
  }, [isActive, onComplete])

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          className="fixed inset-0 z-[9999] pointer-events-none bg-black"
          initial={{ filter: 'blur(0px)', opacity: 0 }}
          animate={{ filter: ['blur(0px)', 'blur(20px)'], opacity: [0, 0.5, 0] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeInOut', times: [0, 0.5, 1] }}
        />
      )}
    </AnimatePresence>
  )
}

export const WipeTransition: React.FC<TransitionProps> = ({
  isActive,
  onComplete
}) => {
  useEffect(() => {
    if (isActive) {
      const timer = setTimeout(onComplete, 500)
      return () => clearTimeout(timer)
    }
  }, [isActive, onComplete])

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          className="fixed inset-0 z-[9999] pointer-events-none bg-black"
          initial={{ clipPath: 'inset(0 100% 0 0)' }}
          animate={{ clipPath: ['inset(0 100% 0 0)', 'inset(0 0 0 0)', 'inset(0 0 0 0)', 'inset(0 0 100% 0)'] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeInOut', times: [0, 0.4, 0.6, 1] }}
        />
      )}
    </AnimatePresence>
  )
}

export const CircleRevealTransition: React.FC<TransitionProps> = ({
  isActive,
  onComplete
}) => {
  useEffect(() => {
    if (isActive) {
      const timer = setTimeout(onComplete, 600)
      return () => clearTimeout(timer)
    }
  }, [isActive, onComplete])

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          className="fixed inset-0 z-[9999] pointer-events-none bg-black"
          initial={{ clipPath: 'circle(0% at 50% 50%)' }}
          animate={{ clipPath: ['circle(0% at 50% 50%)', 'circle(75% at 50% 50%)', 'circle(75% at 50% 50%)', 'circle(0% at 50% 50%)'] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: 'easeInOut', times: [0, 0.4, 0.6, 1] }}
        />
      )}
    </AnimatePresence>
  )
}

export const GlitchTransition: React.FC<TransitionProps> = ({
  isActive,
  onComplete
}) => {
  useEffect(() => {
    if (isActive) {
      const timer = setTimeout(onComplete, 500)
      return () => clearTimeout(timer)
    }
  }, [isActive, onComplete])

  return (
    <AnimatePresence>
      {isActive && (
        <motion.div
          className="fixed inset-0 z-[9999] pointer-events-none bg-black"
          initial={{ opacity: 0, x: 0 }}
          animate={{ 
            opacity: [0, 0.8, 0.8, 0],
            x: [0, -5, 5, 0]
          }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeInOut', times: [0, 0.2, 0.8, 1] }}
        />
      )}
    </AnimatePresence>
  )
}

// ============================================
// TRANSITION METADATA
// ============================================
export interface TransitionMeta {
  id: TransitionType
  name: string
  description: string
  style: 'subtle' | 'modern' | 'elegant' | 'dynamic' | 'tech' | 'retro'
  duration: number
  color: string
  icon: string
}

export const TRANSITION_METADATA: TransitionMeta[] = [
  {
    id: 'fade',
    name: 'Clean Fade',
    description: 'Simple, clean opacity fade between pages',
    style: 'subtle',
    duration: 400,
    color: '#8b5cf6',
    icon: '🌅'
  },
  {
    id: 'crossfade',
    name: 'Crossfade',
    description: 'Smooth crossfade with slight pause',
    style: 'modern',
    duration: 500,
    color: '#3b82f6',
    icon: '🎭'
  },
  {
    id: 'soft-fade',
    name: 'Soft Fade',
    description: 'Very subtle, barely noticeable fade',
    style: 'elegant',
    duration: 350,
    color: '#f97316',
    icon: '✨'
  },
  {
    id: 'slide-left',
    name: 'Slide Left',
    description: 'Swipe left to navigate to next page',
    style: 'dynamic',
    duration: 500,
    color: '#10b981',
    icon: '⬅️'
  },
  {
    id: 'slide-right',
    name: 'Slide Right',
    description: 'Swipe right to go back',
    style: 'dynamic',
    duration: 500,
    color: '#06b6d4',
    icon: '➡️'
  },
  {
    id: 'scale',
    name: 'Scale Zoom',
    description: 'Dramatic zoom in/out effect',
    style: 'modern',
    duration: 500,
    color: '#ef4444',
    icon: '🔍'
  },
  {
    id: 'blur',
    name: 'Blur Dissolve',
    description: 'Soft blur transition between pages',
    style: 'elegant',
    duration: 500,
    color: '#8b5cf6',
    icon: '🌫️'
  },
  {
    id: 'wipe',
    name: 'Directional Wipe',
    description: 'Clean wipe from left to right',
    style: 'tech',
    duration: 500,
    color: '#00ff85',
    icon: '🧹'
  },
  {
    id: 'circle-reveal',
    name: 'Circle Reveal',
    description: 'Expanding circle reveal effect',
    style: 'modern',
    duration: 600,
    color: '#ff006e',
    icon: '⭕'
  },
  {
    id: 'glitch',
    name: 'Glitch',
    description: 'Digital glitch transition effect',
    style: 'retro',
    duration: 500,
    color: '#00ff41',
    icon: '📺'
  }
]

// ============================================
// TRANSITION DISPATCHER
// ============================================
export const getRandomTransition = (): TransitionType => {
  const transitions: TransitionType[] = [
    'fade', 'crossfade', 'soft-fade', 'slide-left', 'slide-right',
    'scale', 'blur', 'wipe', 'circle-reveal', 'glitch'
  ]
  return transitions[Math.floor(Math.random() * transitions.length)]
}

// Component mapping for dynamic rendering
export const TRANSITION_COMPONENTS = {
  'fade': FadeTransition,
  'crossfade': CrossfadeTransition,
  'soft-fade': SoftFadeTransition,
  'slide-left': SlideLeftTransition,
  'slide-right': SlideRightTransition,
  'scale': ScaleTransition,
  'blur': BlurTransition,
  'wipe': WipeTransition,
  'circle-reveal': CircleRevealTransition,
  'glitch': GlitchTransition
}

// ============================================
// PAGE TRANSITION WRAPPER
// ============================================
interface PageTransitionProps {
  type: TransitionType
  isActive: boolean
  onComplete: () => void
}

export const PageTransition: React.FC<PageTransitionProps> = ({
  type,
  isActive,
  onComplete
}) => {
  const TransitionComponent = TRANSITION_COMPONENTS[type] || FadeTransition

  return <TransitionComponent isActive={isActive} onComplete={onComplete} />
}
