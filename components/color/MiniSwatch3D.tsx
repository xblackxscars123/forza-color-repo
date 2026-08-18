'use client'

import React, { useRef, useEffect, useState, Suspense, Component } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { CarColor } from '@/types'
import { hsbToHex } from '@/lib/utils/colorUtils'
import { getMaterialModel, isDualTonePaint } from '@/lib/utils/materialModels'
import { blendDualToneFH6, ColorLayer } from '@/lib/utils/colorBlending'

// ─── Paint Material Builder (shared logic from WebGLPaintPreview) ────────────

function buildPaintMaterial(
  color1: ColorLayer,
  color2: ColorLayer,
  colorType?: string
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial()

  if (colorType && isDualTonePaint(colorType)) {
    const model = getMaterialModel(colorType)
    const blendResult = blendDualToneFH6(color1, color2, model.blendMode)

    // Base diffuse color = blended result
    mat.color = new THREE.Color(
      hsbToHex(blendResult.blended.h, blendResult.blended.s, blendResult.blended.b)
    )

    mat.roughness = model.baseRoughness
    mat.metalness = model.baseMetalness
    mat.clearcoat = model.baseClearcoat
    mat.clearcoatRoughness = model.baseClearcoatRoughness

    // Specular highlight from color2 (the flake/specular layer)
    const hlHex = hsbToHex(color2.h, color2.s, color2.b)
    mat.specularColor = new THREE.Color(hlHex)
    mat.specularIntensity = blendResult.specularIntensity

    // Sheen for pearlescent/color-shift
    if (model.dualColorMapping.sheenFrom === 'highlight') {
      mat.sheen = 1.0
      mat.sheenColor = new THREE.Color(hlHex)
      mat.sheenRoughness = model.baseRoughness
    } else if (model.dualColorMapping.sheenFrom === 'base') {
      mat.sheen = 0.5
      const baseHex = hsbToHex(color1.h, color1.s, color1.b)
      mat.sheenColor = new THREE.Color(baseHex)
      mat.sheenRoughness = model.baseRoughness * 0.5
    }

    // Flake effect: boost clearcoat
    if (model.hasFlakes) {
      mat.clearcoat = Math.max(mat.clearcoat, 0.8)
      mat.clearcoatRoughness = 0.15
    }
  } else {
    // Single-color paint
    const hex = hsbToHex(color1.h, color1.s, color1.b)
    mat.color = new THREE.Color(hex)
    const model = getMaterialModel(colorType)
    mat.roughness = model.baseRoughness
    mat.metalness = model.baseMetalness
    mat.clearcoat = model.baseClearcoat
    mat.clearcoatRoughness = model.baseClearcoatRoughness
    mat.specularIntensity = color1.s > 0.7 ? 1.0 : color1.s > 0.4 ? 0.6 : color1.s > 0.2 ? 0.3 : 0.1
    mat.specularColor = new THREE.Color(0xffffff)
  }

  return mat
}

// ─── Paint Material Builder (shared logic from WebGLPaintPreview) ────────────
// Instead of a plain sphere, we use a curved panel shape that looks like
// a section of a car body — it shows the reflection better.

class EnvErrorBoundary extends Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback?: React.ReactNode }) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error: Error) {
    console.warn('HDRI environment failed to load, falling back to lights only:', error)
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || null
    }
    return this.props.children
  }
}

function CurvedPanel() {
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame((_state, _delta) => {
    // Static — no animation
  })

  return (
    <mesh ref={meshRef} rotation={[0.1, 0.3, 0]} position={[0, 0, 0]}>
      {/* A rounded, curved shape that shows reflections well */}
      <sphereGeometry args={[1.3, 48, 36]} />
      <meshPhysicalMaterial
        color="#cccccc"
        roughness={0.3}
        metalness={0.5}
        clearcoat={0.8}
        clearcoatRoughness={0.1}
        envMapIntensity={1.2}
      />
    </mesh>
  )
}

/**
 * MiniSwatch3D — A tiny 3D preview sphere/panel that renders the paint
 * material using PBR (same as the full WebGLPaintPreview).
 *
 * This is designed to be embedded inline in color cards, and uses lazy
 * loading for Three.js.
 *
 * For dual-tone paints, the sphere will show the highlight color (color2)
 * in the lit areas and the base color (color1) in the shadow areas —
 * accurately simulating Forza's view-dependent paint rendering.
 */
interface MiniSwatch3DProps {
  color: CarColor
  size?: number // Width/height in pixels (default: 128)
  interactive?: boolean // Allow orbit controls (default: false)
  autoRotate?: boolean // Slowly rotate to show color-shift (default: true)
}

function SwatchScene({ color, autoRotate }: { color: CarColor; autoRotate: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null)
  const paintMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null)

  const c1 = color.color1 || { h: 0, s: 0, b: 0 }
  const c2 = color.color2 || color.color1 || { h: 0, s: 0, b: 0 }

  // Build the paint material once
  useEffect(() => {
    const mat = buildPaintMaterial(c1, c2, color.colorType)
    paintMatRef.current = mat
    if (meshRef.current) {
      meshRef.current.material = mat
    }
    return () => {
      mat.dispose()
      paintMatRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Update material when color changes
  useEffect(() => {
    if (!paintMatRef.current) {
      paintMatRef.current = buildPaintMaterial(c1, c2, color.colorType)
      if (meshRef.current) {
        meshRef.current.material = paintMatRef.current
      }
      return
    }

    const newPaint = buildPaintMaterial(c1, c2, color.colorType)
    const paint = paintMatRef.current

    paint.color.copy(newPaint.color)
    paint.roughness = newPaint.roughness
    paint.metalness = newPaint.metalness
    paint.clearcoat = newPaint.clearcoat
    paint.clearcoatRoughness = newPaint.clearcoatRoughness

    // Reset then set specular/sheen
    paint.specularColor = new THREE.Color(0x000000)
    paint.specularIntensity = 0
    paint.sheen = 0
    paint.sheenColor = new THREE.Color(0x000000)
    paint.sheenRoughness = 0.5

    if (newPaint.specularColor) paint.specularColor.copy(newPaint.specularColor)
    if (newPaint.specularIntensity) paint.specularIntensity = newPaint.specularIntensity
    if (newPaint.sheen) paint.sheen = newPaint.sheen
    if (newPaint.sheenColor) paint.sheenColor.copy(newPaint.sheenColor)
    if (newPaint.sheenRoughness) paint.sheenRoughness = newPaint.sheenRoughness

    paint.needsUpdate = true
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c1.h, c1.s, c1.b, c2.h, c2.s, c2.b, color.colorType])

  useFrame((_state, delta) => {
    if (autoRotate && meshRef.current) {
      meshRef.current.rotation.y += delta * 0.4
      meshRef.current.rotation.x = 0.15 + Math.sin(Date.now() * 0.001) * 0.05
    }
  })

  return (
    <mesh ref={meshRef} rotation={[0.1, 0.3, 0]}>
      {/* A slightly flattened sphere for a more panel-like appearance */}
      <sphereGeometry args={[1.3, 48, 36]} />
    </mesh>
  )
}

export default function MiniSwatch3D({
  color,
  size,
  interactive = false,
  autoRotate = true,
}: MiniSwatch3DProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div
        className="flex items-center justify-center bg-black/10 rounded-lg animate-pulse"
        style={size ? { width: size, height: size } : { width: '100%', height: '100%' }}
      >
        <span className="text-[10px] opacity-50">3D...</span>
      </div>
    )
  }

  return (
    <div
      className="relative overflow-hidden rounded-lg"
      style={size ? { width: size, height: size } : { width: '100%', height: '100%' }}
    >
      <Canvas
        camera={{ position: [0, 0, 3.5], fov: 30 }}
        gl={{ antialias: true, alpha: true }}
        style={{ width: '100%', height: '100%' }}
      >
        {/* Simple but effective lighting */}
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 5, 5]} intensity={1.5} />
        <directionalLight position={[-3, 2, 3]} intensity={0.5} />
        <directionalLight position={[2, -1, -4]} intensity={0.3} />

        {/* HDR environment for reflections — load local file to avoid CDN fetch errors */}
        <EnvErrorBoundary fallback={<CurvedPanel />}>
          <Suspense fallback={null}>
            <Environment files="/hdri/studio_small_03_1k.hdr" background={false} />
          </Suspense>
        </EnvErrorBoundary>

        <Suspense fallback={<CurvedPanel />}>
          <SwatchScene color={color} autoRotate={autoRotate} />
        </Suspense>

        {interactive && (
          <OrbitControls
            enablePan={false}
            enableZoom={false}
            minDistance={2}
            maxDistance={6}
            autoRotate={autoRotate}
            autoRotateSpeed={2}
          />
        )}
      </Canvas>
    </div>
  )
}
