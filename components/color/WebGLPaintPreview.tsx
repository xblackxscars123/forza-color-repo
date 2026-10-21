'use client'

import React, { useRef, useMemo, useEffect, useState, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Environment, ContactShadows, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { TGALoader } from 'three-stdlib'
import { CarColor } from '@/types'
import { hsbToHex } from '@/lib/utils/colorUtils'
import { getMaterialModel, isDualTonePaint } from '@/lib/utils/materialModels'
import { blendDualToneFH6, ColorLayer } from '@/lib/utils/colorBlending'

// ─── TGA Texture Support for GLTFLoader ──────────────────────────────────────
// Register a custom LoadingManager that routes .tga files to TGALoader.
// drei's useGLTF creates a GLTFLoader that uses the default manager, so we
// register the handler on DefaultLoadingManager once at module load.
if (typeof window !== 'undefined') {
  const tgaLoader = new TGALoader()
  THREE.DefaultLoadingManager.addHandler(/\.tga$/i, tgaLoader)

  // Also patch TextureLoader.prototype.load as a fallback so that any
  // TextureLoader created without a manager still handles TGA URIs.
  const origTextureLoad = THREE.TextureLoader.prototype.load

  THREE.TextureLoader.prototype.load = function (
    this: THREE.TextureLoader,
    url: string,
    ...args: any[]
  ) {
    if (typeof url === 'string' && url.toLowerCase().endsWith('.tga')) {
      return tgaLoader.load(url, ...(args as [any, any, any])) as unknown as THREE.Texture
    }
    return origTextureLoad.call(this, url, ...(args as [any, any, any]))
  } as unknown as typeof THREE.TextureLoader.prototype.load

  // Suppress noisy GLTFLoader texture warnings for blob/data URLs that
  // are common in production builds and don't affect rendering.
  const origWarn = console.warn
  console.warn = function (...args: any[]) {
    const msg = typeof args[0] === 'string' ? args[0] : ''
    if (msg.includes("GLTFLoader: Couldn't load texture blob:")) return
    origWarn.apply(console, args)
  } as unknown as typeof console.warn
}

// hook retained for compatibility; no extra patching needed because the
// global manager and TextureLoader shim are already active above.
function useGLTFWithTGA(path: string) {
  return useGLTF(path)
}

interface WebGLPaintPreviewProps {
  color: CarColor
}

// ─── Error Boundaries ────────────────────────────────────────────────────────

class HDRIErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  componentDidCatch(error: Error) {
    console.warn('HDRI environment failed to load:', error)
  }
  render() {
    if (this.state.hasError) {
      return (
        <>
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 5, 5]} intensity={1.5} />
          <directionalLight position={[-3, 2, 3]} intensity={0.5} />
          <directionalLight position={[2, -1, -4]} intensity={0.3} />
          <directionalLight position={[0, 8, 0]} intensity={0.25} />
        </>
      )
    }
    return this.props.children
  }
}

class ModelErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode; fallback?: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: null }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }
  componentDidCatch(error: Error) {
    console.warn('[3D] Model failed to load:', error.message)
  }
  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <mesh>
            <boxGeometry args={[1.5, 0.4, 3.5]} />
            <meshStandardMaterial color="#555" />
          </mesh>
        )
      )
    }
    return this.props.children
  }
}

// ─── Model Configurations ────────────────────────────────────────────────────
interface ModelConfig {
  id: string
  name: string
  path: string
  bodyMeshes: Set<string>
  glassMeshes: Set<string>
  bodyMaterials: Set<string>
  glassMaterials: Set<string>
  tyreMaterials?: Set<string>
  rimMaterials?: Set<string>
  // eslint-disable-next-line no-unused-vars -- predicate signature is part of the public contract
  isBody?: (meshName: string, materialName: string, size: THREE.Vector3) => boolean
}

const MODEL_CONFIGS: Record<string, ModelConfig> = {
  lancer: {
    id: 'lancer',
    name: 'Lancer Evo X',
    path: '/models/lancer-evo/lancer-evo.glb',
    bodyMeshes: new Set([
      'Body',
      'BumperF',
      'BumperR',
      'FenderL',
      'FenderR',
      'Hood',
      'Trunk',
      'DoorL',
      'DoorR',
      'DoorRL',
      'DoorRR',
      'SkirtL',
      'SkirtR',
      'Spoiler',
      'Base',
      'MirrorL',
      'MirrorR',
    ]),
    glassMeshes: new Set([
      'WindF',
      'WindR',
      'WindFL',
      'WindFR',
      'WindRL',
      'WindRR',
      'BLightLG',
      'HLightLG',
      'HLightRG',
      'BLightRG',
    ]),
    bodyMaterials: new Set<string>(),
    glassMaterials: new Set<string>(),
  },
  porsche: {
    id: 'porsche',
    name: 'Porsche 911 (1975)',
    path: '/models/free-1975-porsche-911-930-turbo/free_1975_porsche_911_930_turbo.glb',
    bodyMeshes: new Set<string>(),
    glassMeshes: new Set<string>(),
    // Documented fallback hint only: isBody below overrides this for the
    // Porsche because its mesh names are opaque (Object_0..Object_74) and
    // its material names are unreliable (930_plastics is used for both a
    // full body shell and interior dashboard pieces).
    bodyMaterials: new Set(['paint', 'coat']),
    glassMaterials: new Set(['glass']),
    tyreMaterials: new Set(['930_tire']),
    rimMaterials: new Set(['930_rim']),
    // Geometry-based body classifier. Body panels are large in at least one
    // horizontal axis and have real thickness; interior/trim/tyres are
    // compact and the backdrop plane is flat, so neither matches.
    // Non-body materials are excluded by name first; geometry then classifies
    // only the remaining candidates. This is safer than geometry alone because
    // a long thin trim strip or the flat backdrop plane could otherwise satisfy
    // the size threshold and get painted.
    isBody: (_meshName, materialName, size) => {
      if (PORSCHE_TRIM_MATERIALS.has(materialName)) return false
      const footprint = Math.max(size.x, size.z)
      const thickness = Math.min(size.x, size.y, size.z)
      return footprint >= 2.0 && thickness >= 0.02
    },
  },
}

// Porsche materials that must never take the user paint colour.
const PORSCHE_TRIM_MATERIALS = new Set([
  '930_chromes',
  '930_stickers',
  '930_lights',
  '930_lights_refraction',
  '930_wunderbaum',
  'plate',
  'material_0',
])

// Tyre primitive material names baked into the GLB
const TYRE_MATERIAL_NAMES = new Set(['Tire', 'Black'])

// Shared fixed materials (never change)
const glassMat = new THREE.MeshPhysicalMaterial({
  color: '#0a0e18',
  roughness: 0.02,
  metalness: 0.1,
  transmission: 0.85,
  transparent: true,
  opacity: 0.35,
})
const tyreMat = new THREE.MeshStandardMaterial({ color: '#111111', roughness: 0.9, metalness: 0.0 })
const rimMat = new THREE.MeshStandardMaterial({
  color: '#c0c0c0',
  metalness: 0.95,
  roughness: 0.08,
})
const neutralMat = new THREE.MeshStandardMaterial({
  color: '#2a2a2a',
  roughness: 0.6,
  metalness: 0.3,
})

/**
 * Build a THREE.js MeshPhysicalMaterial from FH6 material model + colors.
 *
 * For dual-tone paints, this creates a layered material where:
 * - The base color = absorptive layer (visible in shadows/ambient)
 * - Specular/sheen = highlight color controlled by saturation-driven blend
 * - Clearcoat = rendered on top with appropriate tint
 */
function buildPaintMaterial(
  color1: ColorLayer,
  color2: ColorLayer,
  colorType?: string
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial()

  if (colorType && isDualTonePaint(colorType)) {
    const model = getMaterialModel(colorType)
    const blendResult = blendDualToneFH6(color1, color2, model.blendMode)

    // The blended color is the base diffuse color
    mat.color = new THREE.Color(
      hsbToHex(blendResult.blended.h, blendResult.blended.s, blendResult.blended.b)
    )

    // Physical properties from the material model
    mat.roughness = model.baseRoughness
    mat.metalness = model.baseMetalness
    mat.clearcoat = model.baseClearcoat
    mat.clearcoatRoughness = model.baseClearcoatRoughness

    // Specular highlight: uses the highlight color (the flake/specular layer)
    const hlHex = hsbToHex(color2.h, color2.s, color2.b)

    // Saturation-driven specular intensity
    mat.specularColor = new THREE.Color(hlHex)
    mat.specularIntensity = blendResult.specularIntensity

    // Sheen layer: provides the pearlescent/color-shift effect
    // The sheen color comes from whichever color dominates the blend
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

    // Flake effect: for metal flake, add rough clearcoat with sparkle
    if (model.hasFlakes) {
      mat.clearcoat = Math.max(mat.clearcoat, 0.8)
      mat.clearcoatRoughness = 0.15
    }
  } else {
    // Single-color paint (solid, matte, chrome, etc.)
    const hex = hsbToHex(color1.h, color1.s, color1.b)
    mat.color = new THREE.Color(hex)
    const model = getMaterialModel(colorType)
    mat.roughness = model.baseRoughness
    mat.metalness = model.baseMetalness
    mat.clearcoat = model.baseClearcoat
    mat.clearcoatRoughness = model.baseClearcoatRoughness

    // Saturation-driven specular intensity
    mat.specularIntensity = color1.s > 0.7 ? 1.0 : color1.s > 0.4 ? 0.6 : color1.s > 0.2 ? 0.3 : 0.1
  }

  return mat
}

function CarModel({ color, config }: { color: CarColor; config: ModelConfig }) {
  const { scene } = useGLTFWithTGA(config.path)
  const paintMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null)

  const c1 = color.color1 || { h: 0, s: 0, b: 0 }
  const c2 = color.color2 || color.color1 || { h: 0, s: 0, b: 0 }

  const cloned = useMemo(() => {
    const clone = scene.clone(true)
    const paint = buildPaintMaterial(c1, c2, color.colorType)
    paintMatRef.current = paint

    const bodyHits: string[] = []

    clone.traverse(child => {
      if (!(child instanceof THREE.Mesh)) return
      const meshName = child.name || ''
      const origMatName: string = Array.isArray(child.material)
        ? (child.material[0]?.name ?? '')
        : (child.material?.name ?? '')

      const cleanMeshName = meshName.replace(/_?\d+$/, '')
      const cleanMatName = origMatName.toLowerCase().trim()

      const isGlass =
        config.glassMeshes.has(cleanMeshName) || config.glassMaterials.has(cleanMatName)
      // Geometry-based body detection is only computed when the model
      // declares isBody (the Porsche). The Lancer uses cheap name matching
      // across 171 meshes and does not need per-mesh bounding boxes.
      const meshSize = config.isBody
        ? new THREE.Box3().setFromObject(child).getSize(new THREE.Vector3())
        : new THREE.Vector3()
      const isBody = config.isBody
        ? config.isBody(meshName, cleanMatName, meshSize)
        : config.bodyMeshes.has(cleanMeshName) ||
          config.bodyMeshes.has(meshName) ||
          config.bodyMaterials.has(cleanMatName)

      if (isGlass) {
        child.material = glassMat
      } else if (isBody) {
        child.material = paint
        bodyHits.push(meshName)
      } else if (
        meshName.startsWith('Tire') ||
        cleanMeshName.startsWith('Tire') ||
        config.tyreMaterials?.has(cleanMatName) ||
        config.rimMaterials?.has(cleanMatName)
      ) {
        // Lancer: primitive material name decides tyre vs rim.
        // Porsche: config sets decide; rim wins over tyre for the same mesh.
        const isRim = config.rimMaterials?.has(cleanMatName) ?? false
        const isTyre =
          config.tyreMaterials?.has(cleanMatName) ?? TYRE_MATERIAL_NAMES.has(origMatName)
        child.material = isRim ? rimMat : isTyre ? tyreMat : rimMat
      } else {
        child.material = neutralMat
      }

      child.castShadow = true
      child.receiveShadow = true
    })

    // Auto-center & auto-scale based on bounding box
    const box = new THREE.Box3().setFromObject(clone)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    const maxDim = Math.max(size.x, size.y, size.z)
    const scale = maxDim > 0 ? 3.2 / maxDim : 1
    clone.scale.set(scale, scale, scale)
    clone.position.set(-center.x * scale, -center.y * scale + 0.02, -center.z * scale)

    return clone
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, config.id]) // re-clone only when scene changes or model id changes

  // Mutate existing paint material when color changes — no re-clone needed
  useEffect(() => {
    const paint = paintMatRef.current
    if (!paint) return

    const newPaint = buildPaintMaterial(c1, c2, color.colorType)

    paint.color.copy(newPaint.color)
    paint.roughness = newPaint.roughness
    paint.metalness = newPaint.metalness
    paint.clearcoat = newPaint.clearcoat
    paint.clearcoatRoughness = newPaint.clearcoatRoughness

    // Reset then set specular to avoid stale dual-tone values when switching
    // to a single-tone color that does not set these explicitly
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
  }, [c1.h, c1.s, c1.b, c2.h, c2.s, c2.b, color.colorType])
  return <primitive object={cloned} />
}

function FallbackModel() {
  return (
    <mesh>
      <boxGeometry args={[1.5, 0.4, 3.5]} />
      <meshStandardMaterial color="#444" />
    </mesh>
  )
}

function CarWrapper({ color, modelConfig }: { color: CarColor; modelConfig: ModelConfig }) {
  const carGroupRef = useRef<THREE.Group>(null)

  useFrame((_state, delta) => {
    // Stopped auto-rotation per user request
  })

  return (
    <group ref={carGroupRef}>
      <Suspense fallback={<FallbackModel />}>
        <ModelErrorBoundary fallback={<FallbackModel />}>
          <CarModel color={color} config={modelConfig} />
        </ModelErrorBoundary>
      </Suspense>
    </group>
  )
}

export default function WebGLPaintPreview({ color }: WebGLPaintPreviewProps) {
  const [mounted, setMounted] = useState(false)
  const [ambientIntensity, setAmbientIntensity] = useState(0.4)
  const [dirIntensity, setDirIntensity] = useState(1.5)
  const [environment, setEnvironment] = useState('studio_small_03_1k.hdr')
  const [showControls, setShowControls] = useState(false)
  const [bgType, setBgType] = useState<'black' | 'white'>('black')
  const [modelId, setModelId] = useState<string>('lancer')

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div className="w-full h-[20vh] min-h-[110px] max-h-[180px] flex items-center justify-center bg-black/10 rounded-lg animate-pulse">
        <span className="text-sm opacity-50">Loading 3D Preview...</span>
      </div>
    )
  }

  const modelConfig = MODEL_CONFIGS[modelId] || MODEL_CONFIGS.lancer

  return (
    <div className="w-full rounded-lg bg-gradient-to-b from-gray-800 to-gray-900 relative">
      <div className="h-[20vh] min-h-[110px] max-h-[180px] relative overflow-hidden rounded-lg">
        {/* Background selector on the top left */}
        <div className="absolute top-2 left-2 flex gap-1.5 z-20 bg-black/50 backdrop-blur-md p-1 rounded-full border border-white/10">
          <button
            onClick={() => setBgType('black')}
            className={`w-5 h-5 rounded-full transition-all border ${
              bgType === 'black'
                ? 'bg-[#0d0d11] border-white scale-110 shadow-lg'
                : 'bg-[#0d0d11] border-transparent hover:border-white/30'
            }`}
            title="Dark Background"
            aria-label="Set dark background"
          />
          <button
            onClick={() => setBgType('white')}
            className={`w-5 h-5 rounded-full transition-all border ${
              bgType === 'white'
                ? 'bg-[#f3f4f6] border-black scale-110 shadow-lg'
                : 'bg-[#f3f4f6] border-transparent hover:border-black/30'
            }`}
            title="Light Background"
            aria-label="Set light background"
          />
        </div>

        {/* Model selector on the top right, to the left of the Settings button */}
        <div className="absolute top-2 right-12 sm:right-14 z-20">
          <select
            value={modelId}
            onChange={e => setModelId(e.target.value)}
            className="bg-black/60 hover:bg-black/80 text-white text-[10px] sm:text-xs rounded-full px-2 py-1 sm:px-3 sm:py-1.5 backdrop-blur-md border border-white/10 outline-none focus:border-fuchsia-500 transition-colors shadow-lg cursor-pointer font-medium max-w-[85px] sm:max-w-none overflow-hidden text-ellipsis whitespace-nowrap"
          >
            {Object.values(MODEL_CONFIGS).map(m => (
              <option key={m.id} value={m.id} className="bg-gray-950 text-white font-medium">
                {m.name}
              </option>
            ))}
          </select>
        </div>

        <Canvas camera={{ position: [3.0, 0.35, 0.2], fov: 38 }}>
          <color attach="background" args={[bgType === 'black' ? '#0d0d11' : '#f3f4f6']} />
          <HDRIErrorBoundary>
            {environment === 'studio_small_03_1k.hdr' ? (
              <Environment files="/hdri/studio_small_03_1k.hdr" />
            ) : (
              <Environment preset={environment as any} />
            )}
          </HDRIErrorBoundary>

          {/* Upgraded Professional Studio 4-Point Lighting */}
          <ambientLight intensity={ambientIntensity * 1.15} />
          {/* Key Light */}
          <directionalLight position={[5, 6, 5]} intensity={dirIntensity} castShadow />
          {/* Fill Light (Soft front-left fill) */}
          <directionalLight position={[-5, 3, 2]} intensity={dirIntensity * 0.45} />
          {/* Rim Light / Backlight (Accentuates edges from behind) */}
          <directionalLight position={[0, 4, -6]} intensity={dirIntensity * 0.8} />
          {/* Top Light (Accentuates roof and hood contours) */}
          <directionalLight position={[0, 8, 0]} intensity={dirIntensity * 0.25} />

          <CarWrapper color={color} modelConfig={modelConfig} />

          <ContactShadows position={[0, -0.42, 0]} opacity={0.65} scale={8} blur={1.5} far={3} />
          <OrbitControls
            enablePan={false}
            enableZoom
            minDistance={2}
            maxDistance={8}
            autoRotate={false}
          />
        </Canvas>

        <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/50 text-white text-[10px] rounded backdrop-blur-md font-medium pointer-events-none">
          Drag to rotate • Scroll to zoom
        </div>
      </div>

      {/* Settings button — outside the height-constrained div so panel isn't clipped */}
      <div className="absolute top-2 right-2 flex flex-col items-end gap-2 z-20">
        <button
          onClick={() => setShowControls(!showControls)}
          className="bg-black/60 hover:bg-black/80 text-white w-8 h-8 sm:w-10 sm:h-10 rounded-full backdrop-blur-md transition-colors shadow-lg border border-white/10 text-sm sm:text-lg flex items-center justify-center"
          title="3D Viewer Settings"
        >
          ⚙️
        </button>

        {showControls && (
          <div className="bg-black/95 backdrop-blur-xl p-3 sm:p-5 rounded-xl shadow-2xl border border-white/20 w-52 sm:w-64 text-white text-xs sm:text-sm space-y-3 sm:space-y-5">
            <div>
              <label className="block text-[10px] sm:text-xs font-semibold text-gray-300 mb-1.5 sm:mb-2 uppercase tracking-wider">
                Lighting Environment
              </label>
              <select
                value={environment}
                onChange={e => setEnvironment(e.target.value)}
                className="w-full bg-white/10 border border-white/20 rounded-lg p-1.5 sm:p-2 text-white outline-none focus:border-fuchsia-500 transition-colors"
              >
                <option value="studio_small_03_1k.hdr">Default HDRI</option>
                <option value="studio">Bright Studio</option>
                <option value="city">Urban City</option>
                <option value="sunset">Warm Sunset</option>
                <option value="warehouse">Industrial Warehouse</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] sm:text-xs font-semibold text-gray-300 mb-1.5 sm:mb-2 flex justify-between uppercase tracking-wider">
                <span>Sun Light</span>
                <span>{dirIntensity.toFixed(1)}</span>
              </label>
              <input
                type="range"
                min="0"
                max="3"
                step="0.1"
                value={dirIntensity}
                onChange={e => setDirIntensity(parseFloat(e.target.value))}
                className="w-full accent-fuchsia-500"
                aria-label="Sun light intensity"
              />
            </div>

            <div>
              <label className="block text-[10px] sm:text-xs font-semibold text-gray-300 mb-1.5 sm:mb-2 flex justify-between uppercase tracking-wider">
                <span>Fill Light</span>
                <span>{ambientIntensity.toFixed(1)}</span>
              </label>
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={ambientIntensity}
                onChange={e => setAmbientIntensity(parseFloat(e.target.value))}
                className="w-full accent-fuchsia-500"
                aria-label="Fill light intensity"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// Preload models so they are ready when the viewer mounts
useGLTF.preload('/models/lancer-evo/lancer-evo.glb')
useGLTF.preload('/models/free-1975-porsche-911-930-turbo/free_1975_porsche_911_930_turbo.glb')
