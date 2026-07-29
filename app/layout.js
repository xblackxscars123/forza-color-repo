import { Space_Grotesk, Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'
import './wrench-scrollbar.css'
import ErrorBoundary from '@/components/error/ErrorBoundary'
import AccessibilityController from '@/components/system/AccessibilityController'

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-heading',
  display: 'swap',
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://forza-color-repo.vercel.app'),
  title: {
    default: 'Forza Paint Repo | OEM Car Paint & HSB Database',
    template: '%s | Forza Paint Repo',
  },
  description:
    'Search 10,000+ exact OEM car paint codes, hex values, and HSB slider settings for Forza Horizon 5 and Forza Motorsport.',
  keywords: [
    'Forza paint repo',
    'OEM car paint database',
    'Forza Horizon 5 paint codes',
    'Forza Motorsport HSB values',
    'car paint hex codes',
    'Forza color database',
    'FH5 paint shop HSB',
    'OEM paint codes Forza',
    'Forza livery colors',
    'car paint reference',
  ],
  authors: [{ name: 'ResinRonin', url: 'https://github.com/ResinRonin' }],
  creator: 'ResinRonin',
  publisher: 'OEMColorDB',
  category: 'Automotive Tools',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/favicon.svg',
    apple: '/icon-192.png',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: process.env.NEXT_PUBLIC_APP_URL || 'https://forza-color-repo.vercel.app',
    title: 'Forza Paint Repo',
    description:
      'Exact OEM car paint HSB values for Forza Horizon 5 & Motorsport.',
    siteName: 'Forza Paint Repo',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Forza Paint Repo — OEM Car Paint HSB Database',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Forza Paint Repo',
    description:
      'Exact OEM car paint HSB values for Forza Horizon 5 & Motorsport.',
    creator: '@ResinRonin',
    images: ['/og-image.png'],
  },
  alternates: {
    canonical: process.env.NEXT_PUBLIC_APP_URL || 'https://forza-color-repo.vercel.app',
  },
  other: {
    'application-name': 'Forza Paint Repo',
    'apple-mobile-web-app-title': 'Forza Paint Repo',
    'msapplication-TileColor': '#0A0E17',
    'mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-capable': 'yes',
    'apple-mobile-web-app-status-bar-style': 'black-translucent',
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0A0E17',
}

import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/next'

export default function RootLayout({ children }) {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Forza Paint Repo',
    alternateName: 'OEM Car Paint & HSB Database',
    description:
      'Search 10,000+ exact OEM car paint codes, hex values, and HSB slider settings for Forza Horizon 5 and Forza Motorsport.',
    url: process.env.NEXT_PUBLIC_APP_URL || 'https://forza-color-repo.vercel.app',
    applicationCategory: ['GameApplication', 'UtilitiesApplication'],
    operatingSystem: 'Web Browser',
    genre: ['Racing', 'Automotive', 'Design Tools'],
    gamePlatform: ['Web Browser', 'Mobile', 'Desktop'],
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    creator: {
      '@type': 'Person',
      name: 'ResinRonin',
    },
    featureList: [
      'OEM car paint database',
      '10,000+ exact paint codes',
      'Forza Horizon 5 paint reference',
      'Forza Motorsport paint database',
      'HSB slider values',
      'Hex code lookup',
      'Search by manufacturer',
      'Mobile-optimized color reference',
    ],
    about: {
      '@type': 'VideoGame',
      name: 'Forza Horizon 5',
      alternateName: 'FH5',
    },
  }

  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${jakarta.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta name="theme-color" content="#0A0E17" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
        <meta
          name="google-site-verification"
          content="vG2Z9j6nstH8oDSGfxfICIrbefBCUu0cIttuSxMIiOk"
        />
        <link rel="manifest" href="/manifest.json" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/icon-192.png" />

        {/* Resource hints for faster external resource loading */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link rel="preconnect" href="https://vercel.live" />

        {/* Preload critical data asset */}
        <link rel="preload" href="/carColors.json" as="fetch" crossOrigin="anonymous" />

        {/* Preload OG image for social share preview */}
        <link rel="preload" href="/og-image.png" as="image" fetchPriority="high" />

        {/* Preload hero background image */}
        <link rel="preload" href="/hero-bg.png" as="image" fetchPriority="high" />

        {/* Preconnect for Vercel deployment */}
        <link rel="preconnect" href="https://forza-color-repo.vercel.app" />
        <link rel="dns-prefetch" href="https://forza-color-repo.vercel.app" />

        {/* Preconnect for analytics & speed insights */}
        <link rel="preconnect" href="https://vitals.vercel-insights.com" />
        <link rel="dns-prefetch" href="https://vitals.vercel-insights.com" />

        {/* Preconnect for Vercel Blob storage */}
        <link rel="preconnect" href="https://blob.vercel-storage.com" />
        <link rel="dns-prefetch" href="https://blob.vercel-storage.com" />

        {/* Preconnect for Sentry */}
        <link rel="preconnect" href="https://o4507529507438592.ingest.us.sentry.io" />
        <link rel="dns-prefetch" href="https://o4507529507438592.ingest.us.sentry.io" />

        {/* Preconnect for Google APIs */}
        <link rel="preconnect" href="https://www.googleapis.com" />
        <link rel="dns-prefetch" href="https://www.googleapis.com" />

        {/* Preconnect for Google Auth */}
        <link rel="preconnect" href="https://accounts.google.com" />
        <link rel="dns-prefetch" href="https://accounts.google.com" />

        {/* Preconnect for AI SDK */}
        <link rel="preconnect" href="https://api.openai.com" />
        <link rel="dns-prefetch" href="https://api.openai.com" />

        {/* Preconnect for Google Generative AI */}
        <link rel="preconnect" href="https://generativelanguage.googleapis.com" />
        <link rel="dns-prefetch" href="https://generativelanguage.googleapis.com" />

        {/* Preconnect for Turso/libSQL */}
        <link rel="preconnect" href="https://forza-color-repo.turso.io" />
        <link rel="dns-prefetch" href="https://forza-color-repo.turso.io" />

        {/* Preconnect for Vercel OG */}
        <link rel="preconnect" href="https://og-image.vercel.app" />
        <link rel="dns-prefetch" href="https://og-image.vercel.app" />

        {/* Preconnect for NextAuth */}
        <link rel="preconnect" href="https://authjs.dev" />
        <link rel="dns-prefetch" href="https://authjs.dev" />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {/* Defer non-critical scripts to not block initial render */}
        <script
          type="module"
          dangerouslySetInnerHTML={{
            __html: `
              // Defer service worker registration to not block initial render
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', () => {
                  const isDev =
                    window.location.hostname === 'localhost' ||
                    window.location.hostname === '127.0.0.1' ||
                    window.location.hostname === '[::1]' ||
                    window.location.hostname.startsWith('192.168.') ||
                    window.location.hostname.startsWith('10.') ||
                    window.location.hostname.startsWith('172.') ||
                    window.location.hostname.endsWith('.local')
                  const devSwEnabled = localStorage.getItem('DEV_SW_ENABLED') === 'true'

                  if (!isDev || devSwEnabled) {
                    navigator.serviceWorker.register('/sw.js', { scope: '/' })
                      .then(registration => {
                        window.__SW_REGISTERED__ = true
                        if (isDev) console.log('[SW] Registered (dev mode enabled)')

                        registration.addEventListener('updatefound', () => {
                          const newWorker = registration.installing
                          newWorker.addEventListener('statechange', () => {
                            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                              window.__SW_UPDATE_AVAILABLE__ = true
                              if (isDev) console.log('[SW] Update available')
                            }
                          })
                        })
                      })
                      .catch(err => {
                        window.__SW_REGISTERED__ = false
                        console.error('[SW] Registration failed:', err.message)
                      })
                  } else {
                    navigator.serviceWorker.getRegistrations().then(registrations => {
                      registrations.forEach(registration => registration.unregister())
                      window.__SW_REGISTERED__ = false
                    })
                  }
                }, { once: true })
              }
            `,
          }}
        />
      </head>
      <body className={`font-sans antialiased`} suppressHydrationWarning>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <ErrorBoundary>{children}</ErrorBoundary>
        <AccessibilityController />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  )
}
