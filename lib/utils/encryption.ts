// Client-side AES-GCM encryption helper for non-sensitive cached data.
//
// Why client-side? The deployed Vercel WAF (bot protection) challenges API
// routes (all /api/* return 429 in production), and the previous server-returned
// keys were predictable / duplicated across endpoints. For non-sensitive offline
// color caching, a stable per-browser key derived via PBKDF2 is sufficient and
// removes the server dependency entirely (works fully offline, no network fetch).

const APP_SECRET = 'forza-color-repo:v1'
const SALT_STORAGE_KEY = 'forza-encryption-salt'

/**
 * Derive a stable per-browser AES-GCM key.
 *
 * A random salt is generated on first use and persisted in localStorage so the
 * key is stable across reloads (data encrypted earlier can be decrypted later)
 * while still being unique per browser/device.
 */
export async function getEncryptionKey(): Promise<CryptoKey> {
  const encoder = new TextEncoder()

  // Stable per-browser salt, persisted so decrypt works across reloads.
  let salt = ''
  if (typeof window !== 'undefined') {
    salt = window.localStorage.getItem(SALT_STORAGE_KEY) || ''
  }
  if (!salt) {
    const random = crypto.getRandomValues(new Uint8Array(16))
    salt = Array.from(random, b => b.toString(16).padStart(2, '0')).join('')
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(SALT_STORAGE_KEY, salt)
    }
  }

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(APP_SECRET),
    { name: 'PBKDF2' },
    false,
    ['deriveBits', 'deriveKey']
  )

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: encoder.encode(salt),
      iterations: 100_000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  )
}

function bufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}

function base64ToBuffer(base64: string): Uint8Array {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

/** Encrypt arbitrary JSON-serializable data. Returns base64(IV + ciphertext). */
export async function encryptData<T>(data: T): Promise<string> {
  const key = await getEncryptionKey()
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const encoded = new TextEncoder().encode(JSON.stringify(data))
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded)

  const combined = new Uint8Array(iv.byteLength + ciphertext.byteLength)
  combined.set(iv, 0)
  combined.set(new Uint8Array(ciphertext), iv.byteLength)
  return bufferToBase64(combined.buffer)
}

/** Decrypt base64(IV + ciphertext) produced by encryptData. Returns null on failure. */
export async function decryptData<T>(encryptedStr: string): Promise<T | null> {
  try {
    const key = await getEncryptionKey()
    const raw = base64ToBuffer(encryptedStr)
    const iv = raw.slice(0, 12)
    const data = raw.slice(12)
    const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data)
    const decoded = new TextDecoder().decode(decrypted)
    return JSON.parse(decoded) as T
  } catch {
    return null
  }
}
