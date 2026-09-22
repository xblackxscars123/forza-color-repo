import './globals.css'
import './wrench-scrollbar.css'
import ErrorBoundary from '@/components/error/ErrorBoundary'
import AccessibilityController from '@/components/system/AccessibilityController'
import SprayPaintLoader from '@/components/animations/SprayPaintLoader'
import dynamic from 'next/dynamic'

const TutorialPopup = dynamic(() => import('@/components/tutorial/TutorialPopup'), { ssr: false })

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://forza-color-repo.vercel.app'),
  title: {
    default: 'Forza Color Repo | OEM Car Paint & HSB Database',
    template: '%s | Forza Color Repo',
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
    icon: '/icon.svg',
    apple: '/logo.svg',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: process.env.NEXT_PUBLIC_APP_URL || 'https://forza-color-repo.vercel.app',
    title: 'Forza Color Repo',
    description:
      'Exact OEM car paint HSB values for Forza Horizon 5 & Motorsport.',
    siteName: 'Forza Color Repo',
    images: [
      {
        url: '/api/og',
        width: 1200,
        height: 630,
        alt: 'Forza Color Repo — OEM Car Paint HSB Database',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Forza Color Repo',
    description:
      'Exact OEM car paint HSB values for Forza Horizon 5 & Motorsport.',
    creator: '@ResinRonin',
    images: ['/api/og'],
  },
  alternates: {
    canonical: process.env.NEXT_PUBLIC_APP_URL || 'https://forza-color-repo.vercel.app',
  },
  other: {
    'application-name': 'Forza Color Repo',
    'apple-mobile-web-app-title': 'Forza Color Repo',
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
    name: 'Forza Color Repo',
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
      suppressHydrationWarning
    >
      <head>
        {/* Apply the persisted night/day theme before the first paint so the
            CSS variables and Tailwind `dark:` variants are correct from the
            very first render (prevents layout/color flash). Inline so it runs
            before styles are parsed. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function(){try{var t=localStorage.getItem('theme');if(t==='dark'){document.documentElement.classList.add('dark')}else if(t==='light'){document.documentElement.classList.remove('dark')}else{document.documentElement.classList.toggle('dark',window.matchMedia('(prefers-color-scheme: dark)').matches)}}catch(e){}})();
            `,
          }}
        />
        <meta name="theme-color" content="#0A0E17" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
        <meta
          name="google-site-verification"
          content="vG2Z9j6nstH8oDSGfxfICIrbefBCUu0cIttuSxMIiOk"
        />
        <link rel="manifest" href="/manifest.json" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/logo.svg" />

        {/* Resource hints for faster external resource loading */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300..700&family=Plus+Jakarta+Sans:wght@200..800&display=swap" />
        <link rel="preconnect" href="https://vercel.live" />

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
        <SprayPaintLoader />
        <TutorialPopup />
      </body>
    </html>
  )
}
