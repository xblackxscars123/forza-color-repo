// Core Types
import type { CarColor } from './color'

// Re-export car types
export * from '@/types/car'

export type { CarColor } from './color'
export interface HSBColor {
  h: number
  s: number
  b: number
}

export interface ExtractedColor {
  rgb: [number, number, number]
  hsb: HSBColor
  percentage: number
  pixelCount?: number
  name: string
}

export interface ForzaColorMatch {
  extracted: ExtractedColor
  forza: CarColor
  similarity: number
}

export interface DeviceInfo {
  isMobile: boolean
  isTablet: boolean
  isDesktop: boolean
  isTouch: boolean
  isLandscape: boolean
  hasFinePointer: boolean
  screenWidth: number
  screenHeight: number
  screenSize: 'sm' | 'md' | 'lg' | 'xl'
  pixelRatio: number
}

export interface User {
  id: string
  name: string
  email: string
}

// Component Props
export interface HeaderProps {
  isDarkMode: boolean
  onToggleTheme: () => void
}

export interface ImageColorExtractorProps {
  colors?: CarColor[]
  onColorsExtracted?: (colors: ExtractedColor[]) => void
  onColorsFound?: (matches: ForzaColorMatch[]) => void
  onColorSelect?: (color: CarColor) => void
  isDarkMode: boolean
  showTutorial?: boolean
  onTutorialClose?: () => void
  onImageUpload?: (file: File, dataUrl: string) => void
}

// Error Types
export interface AppError {
  message: string
  code?: string
  details?: unknown
}

// Cache Types
export interface CacheEntry<T> {
  data: T
  timestamp: number
  ttl: number
}

export interface CacheManager {
  get<T>(key: string): T | null
  set<T>(key: string, data: T, ttl?: number): void
  clear(key?: string): void
  has(key: string): boolean
}

// Forum Types
export interface ForumTopic {
  id: string
  title: string
  content: string
  category: string
  user_id: string
  username: string
  image_url?: string
  likes: number
  replies_count: number
  view_count: number
  is_pinned: boolean
  created_at: string
  updated_at: string
}

export interface ForumReply {
  id: string
  topic_id: string
  user_id: string
  username: string
  content: string
  image_url?: string
  likes: number
  created_at: string
}
