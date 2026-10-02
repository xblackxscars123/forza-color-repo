export const siteConfig = {
  // App URL - used for SEO, sitemaps, structured data
  appUrl: process.env.NEXT_PUBLIC_APP_URL || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'),

  // API base URL - for internal API calls
  apiUrl: process.env.NEXT_PUBLIC_BASE_URL || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'),

  // Python ML service URL
  pythonApiUrl: process.env.NEXT_PUBLIC_PYTHON_API_URL || (typeof window !== 'undefined' ? window.location.origin.replace('3000', '8000') : 'http://localhost:8000/api'),

  // Telemetry WebSocket URL
  telemetryWsUrl: process.env.NEXT_PUBLIC_TELEMETRY_WS_URL || (typeof window !== 'undefined' ? window.location.origin.replace('http', 'ws').replace('3000', '8080') : 'ws://localhost:8080'),

  // Social URLs
  social: {
    koFi: 'https://ko-fi.com/tunelabs',
    discord: 'https://discord.gg/N4HfuWEXaN',
    github: 'https://github.com/super-android/tunelab',
  },
} as const;

export type SiteConfig = typeof siteConfig;

export function isDevelopment(): boolean {
  if (typeof window === 'undefined') return false;
  const hostname = window.location.hostname;
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname.endsWith('.local');
}
