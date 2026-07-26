import { NextResponse } from 'next/server'
import { jwtVerify } from 'jose'

// ─── Protected data files ────────────────────────────────────────────────────
const PROTECTED_DATA = ['/cars.json', '/tuneforge-cars-full.json', '/discord-manifest.json']

// ─── Legitimate crawlers — ALWAYS allow, never block ────────────────────────
// These are search engines, AI engines, and social preview bots.
// Their traffic is valuable and must never be 403'd.
const GOOD_CRAWLERS = [
  'googlebot',
  'googlebot-image',
  'googlebot-video',
  'google-inspectiontool',
  'bingbot',
  'msnbot',
  'slurp',           // Yahoo
  'duckduckbot',
  'baiduspider',
  'yandexbot',
  'sogou',
  'exabot',
  'applebot',
  'facebot',
  'facebookexternalhit',
  'twitterbot',
  'linkedinbot',
  'discordbot',
  'slackbot',
  'telegrambot',
  'whatsapp',
  'gptbot',          // OpenAI ChatGPT search
  'chatgpt-user',    // ChatGPT browsing
  'claude-web',      // Anthropic Claude
  'anthropic-ai',    // Anthropic general
  'perplexitybot',   // Perplexity AI
  'bytespider',      // TikTok / ByteDance
  'ahrefsbot',       // Ahrefs SEO
  'semrushbot',      // SEMrush SEO
  'mj12bot',         // Majestic SEO
  'rogerbot',        // Moz
  'dotbot',          // OpenSiteExplorer
  'ia_archiver',     // Wayback Machine
  'seznambot',
  '360spider',
  'petalbot',        // Huawei
  'amazonbot',
  'deusu',
]

function isGoodCrawler(ua) {
  const lower = ua.toLowerCase()
  return GOOD_CRAWLERS.some(bot => lower.includes(bot))
}

// ─── Bad scraper / abuse patterns — block these ──────────────────────────────
// Deliberately does NOT include 'bot', 'spider', or 'crawl' to avoid
// accidentally blocking legitimate search engine crawlers.
const BAD_SCRAPER_UA = /curl|wget|python-requests|httpx|scrapy|go-http|java\/|libwww-perl|lwp-|okhttp|java\.net/i

// ─── Trusted crawler IP ranges (bypass bot UA block) ────────────────────────
// SEMrush SiteAuditBot: 85.208.98.128/25
const ALLOWED_CRAWLER_CIDRS = ['85.208.98.128/25']

function ipToInt(ip) {
  const parts = ip.split('.').map(Number)
  if (parts.length !== 4 || parts.some(o => Number.isNaN(o) || o < 0 || o > 255)) return null
  return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0
}

function isIpInCidr(ip, cidr) {
  const ipInt = ipToInt(ip)
  if (ipInt === null) return false
  const [range, bitsStr] = cidr.split('/')
  const bits = Number(bitsStr)
  if (!range || Number.isNaN(bits) || bits < 0 || bits > 32) return false
  const rangeInt = ipToInt(range)
  if (rangeInt === null) return false
  const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0
  return (ipInt & mask) === (rangeInt & mask)
}

function isAllowedCrawlerIp(ip) {
  return ALLOWED_CRAWLER_CIDRS.some(cidr => isIpInCidr(ip, cidr))
}

// ─── JWT Configuration ───────────────────────────────────────────────────────
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-key-for-dev'

// ─── In-memory rate limiter (best-effort; resets on cold start) ──────────────
const _rl = new Map()
const WINDOW = 60_000 // 1 minute

function isRateLimited(key, max) {
  // Prevent memory leak from unbounded Map growth
  if (_rl.size > 10000) _rl.clear()

  const now = Date.now()
  const e = _rl.get(key)
  if (!e || now - e.s > WINDOW) {
    _rl.set(key, { c: 1, s: now })
    return false
  }
  e.c++
  return e.c > max
}

export async function proxy(request) {
  const { pathname } = request.nextUrl
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    request.headers.get('x-real-ip') ??
    '0.0.0.0'
  const ua = request.headers.get('user-agent') ?? ''
  const fetchSite = request.headers.get('sec-fetch-site')
  const fetchMode = request.headers.get('sec-fetch-mode')

  // ── Always pass legitimate search/AI crawlers through ──────────────────────
  // This must come BEFORE any rate-limiting or bot-blocking checks.
  if (ua && isGoodCrawler(ua)) {
    const crawlerResponse = NextResponse.next()
    crawlerResponse.headers.set('X-Robots-Tag', 'index, follow')
    crawlerResponse.headers.set('X-Content-Type-Options', 'nosniff')
    return crawlerResponse
  }

  // ── Block bad scrapers / abuse tools on ALL routes ───────────────────────────
  if (ua && BAD_SCRAPER_UA.test(ua) && !isAllowedCrawlerIp(ip)) {
    const isApi = pathname.startsWith('/api/')
    return new NextResponse(isApi ? JSON.stringify({ error: 'Forbidden' }) : null, {
      status: 403,
      headers: isApi ? { 'Content-Type': 'application/json' } : {},
    })
  }

  // ── Protect raw data JSON files ──────────────────────────────────────────────
  if (PROTECTED_DATA.some(p => pathname === p)) {
    const isDirect = fetchMode === 'navigate' && (fetchSite === 'none' || !fetchSite)
    const isCrossSite = fetchSite === 'cross-site'

    if (isDirect || isCrossSite) {
      return new NextResponse(null, { status: 403 })
    }

    if (isRateLimited('data:' + ip, 20)) {
      return new NextResponse(null, { status: 429, headers: { 'Retry-After': '60' } })
    }
  }

  // ── Rate-limit API routes (100 req/min per IP) ───────────────────────────────
  if (pathname.startsWith('/api/')) {
    if (isRateLimited('api:' + ip, 100)) {
      return new NextResponse(JSON.stringify({ error: 'Too many requests. Slow down.' }), {
        status: 429,
        headers: { 'Content-Type': 'application/json', 'Retry-After': '60' },
      })
    }
  }

  // ── Selective JWT Validation ────────────────────────────────────────────────
  // Protect /api/user/* (Favorites, profiles, settings)
  const isUserRoute = pathname.startsWith('/api/user')
  // Protect POST/PUT/DELETE on /api/tunes (Voting, rating, submitting content)
  const isTuneMutation = pathname.startsWith('/api/tunes') && request.method !== 'GET'
  // Protect POST on /api/process-image (Expensive Python ML Service compute)
  const isMLService = pathname === '/api/process-image' && request.method === 'POST'

  // TEMPORARILY DISABLED: Allow all users to access all features during onboarding
  if (false /* isUserRoute || isTuneMutation || isMLService */) {
    const authHeader = request.headers.get('authorization')
    const token = authHeader?.split(' ')[1]

    if (!token) {
      return new NextResponse(JSON.stringify({ message: 'Authentication required' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    try {
      const secret = new TextEncoder().encode(JWT_SECRET)
      await jwtVerify(token, secret)
    } catch (error) {
      console.error('JWT Verification Error:', error)
      return new NextResponse(JSON.stringify({ message: 'Invalid or expired token' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      })
    }
  }

  // ── Security headers ─────────────────────────────────────────────────────────
  const response = NextResponse.next()

  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')

  if (pathname === '/api/map-proxy') {
    response.headers.set('X-Frame-Options', 'SAMEORIGIN')
  } else {
    response.headers.set('X-Frame-Options', 'DENY')
  }

  response.headers.set(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com https://vercel.live",
      "script-src-elem 'self' 'unsafe-inline' https://va.vercel-scripts.com https://vercel.live",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://vercel.live",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src * data: blob: https://vercel.com https://vercel.live",
      "connect-src 'self' blob: data: http://localhost:8000 https://generativelanguage.googleapis.com https://*.turso.io https://va.vercel-scripts.com https://vitals.vercel-insights.com https://raw.githack.com https://raw.githubusercontent.com https://vercel.live wss://*.pusher.com",
      "frame-src 'self' https://vercel.live https://vercel.com",
    ].join('; ')
  )

  return response
}
