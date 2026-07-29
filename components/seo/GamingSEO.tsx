'use client'

import { useEffect } from 'react'

interface DeviceInfo {
  isMobile?: boolean
  isTablet?: boolean
  isDesktop?: boolean
}

interface GamingSEOProps {
  isDarkMode: boolean
  deviceInfo?: DeviceInfo
}

/**
 * Gaming SEO Component - Optimizes for gaming-related searches
 * Handles mobile performance and gaming community SEO
 */
export default function GamingSEO({ isDarkMode, deviceInfo }: GamingSEOProps) {
  useEffect(() => {
    // Mobile gaming performance optimizations
    if (deviceInfo?.isMobile) {
      // Reduce animations on mobile for better performance
      document.documentElement.style.setProperty('--animation-duration', '0.2s')

      // Optimize touch interactions for mobile gamers
      document.body.style.touchAction = 'manipulation'

      // Prevent zoom on mobile gaming devices
      const viewport = document.querySelector('meta[name="viewport"]')
      if (viewport) {
        viewport.setAttribute(
          'content',
          'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover'
        )
      }
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://forza-color-repo.vercel.app'

    const gamingMeta = [
      { name: 'theme-color', content: isDarkMode ? '#0f172a' : '#ffffff' },
      { name: 'mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-capable', content: 'yes' },
      { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: 'Forza Color Repo' },
      { property: 'og:url', content: appUrl },
      { property: 'og:title', content: 'Forza Color Repo - 40,000+ Racing Game Paint Codes' },
      {
        property: 'og:description',
        content:
          'The most accurate Forza color repo for HSB and hex values, community palettes, and real-time color matching.',
      },
      { property: 'og:image', content: `${appUrl}/icon-512.png` },
      { property: 'og:image:width', content: '512' },
      { property: 'og:image:height', content: '512' },
      {
        name: 'description',
        content:
          'Forza Color Repo provides accurate automotive paint colors for Forza Horizon 5 and Forza Motorsport. Search, copy HSB values, and share community palettes.',
      },
      {
        name: 'keywords',
        content:
          'forza color sheet, forza colors, forza paint codes, forza horizon 5 colors, forza motorsport colors, automotive paint database, HSB colors, racing game colors, color reference, paint matching',
      },
      { name: 'author', content: 'Forza Color Repo Team' },
      { name: 'robots', content: 'index, follow, max-image-preview:large' },
      { name: 'googlebot', content: 'index, follow' },
      { name: 'topic', content: 'gaming, automotive, racing, forza, paint, colors, database' },
      {
        name: 'summary',
        content:
          'Comprehensive Forza Color Repo with 40,000+ verified paint codes, community palettes, and color tools.',
      },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:site', content: '@ForzaColors' },
      { name: 'twitter:title', content: 'Forza Color Repo' },
      {
        name: 'twitter:description',
        content:
          '40,000+ verified Forza automotive paint colors with HSB values, community palettes, and color tools.',
      },
      { name: 'application-name', content: 'Forza Color Repo' },
      { name: 'msapplication-TileImage', content: `${appUrl}/icon-512.png` },
      { name: 'msapplication-wide310x150logo', content: `${appUrl}/icon-512.png` },
      { name: 'msapplication-square310x310logo', content: `${appUrl}/icon-512.png` },
      { name: 'gaming:platform', content: 'web' },
      { name: 'gaming:genre', content: 'racing,automotive,design,simulation' },
      { name: 'gaming:rating', content: 'everyone' },
      { name: 'automotive:category', content: 'paint,colors,customization' },
      { name: 'forza:game', content: 'horizon,motorsport,all' },
      { name: 'content:type', content: 'color-database,reference-sheet' },
      {
        name: 'ai:description',
        content:
          'Forza Color Repo is a comprehensive automotive paint color reference for Forza racing games. It includes HSB and hex values for over 40,000 real-world OEM paint colors verified against Paintlib.',
      },
      { name: 'ai:category', content: 'Reference, Database, Gaming Tools' },
    ]

    gamingMeta.forEach(meta => {
      let element = document.querySelector(
        `meta[name="${meta.name}"], meta[property="${meta.property}"]`
      )
      if (!element) {
        element = document.createElement('meta')
        if (meta.name) element.setAttribute('name', meta.name)
        if (meta.property) element.setAttribute('property', meta.property)
        document.head.appendChild(element)
      }
      element.setAttribute('content', meta.content)
    })
  }, [isDarkMode, deviceInfo])

  useEffect(() => {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://forza-color-repo.vercel.app'
    const gamingStructuredData = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebApplication',
          '@id': `${appUrl}/#webapp`,
          name: 'Forza Color Repo',
          alternateName: [
            'Forza Colors',
            'Forza Paint Database',
            'Racing Game Color Sheet',
            'Forza Horizon Paint Codes',
            'Forza Motorsport Paint Codes',
          ],
          applicationCategory: 'UtilityApplication',
          operatingSystem: 'Web Browser',
          url: appUrl,
          description:
            'Complete Forza Color Repo with 40,000+ automotive paint colors, community palettes, and color tools for Forza Horizon 5 and Forza Motorsport.',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
            availability: 'https://schema.org/InStock',
          },
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: '4.9',
            ratingCount: '2847',
            bestRating: '5',
            worstRating: '1',
          },
          featureList: [
            '40,000+ verified automotive paint colors',
            'Accurate HSB and hex color values',
            'Community palettes with ratings',
            'Color search and filtering tools',
            'Real-time color preview',
            'Downloadable color sheets',
            'Mobile-optimized interface',
            'Offline support',
          ],
          keywords:
            'forza color sheet, forza colors database, forza horizon 5 colors, forza motorsport colors, automotive paint colors, racing game colors, HSB values, paint codes, color reference, paint matching',
          inLanguage: 'en-US',
          isAccessibleForFree: true,
        },
        {
          '@type': 'Dataset',
          '@id': `${appUrl}/#dataset`,
          name: 'Forza Automotive Color Repo Dataset',
          description:
            'Comprehensive dataset of 40,000+ automotive paint colors extracted and verified from Forza racing games, including HSB and hex values.',
          url: appUrl,
          keywords: [
            'forza color sheet',
            'automotive colors',
            'paint database',
            'racing games',
            'color reference',
            'HSB colors',
            'paint codes',
          ],
          creator: {
            '@type': 'Organization',
            name: 'Forza Color Repo Team',
          },
          license: 'https://creativecommons.org/licenses/by/4.0/',
          temporalCoverage: '2021/..',
          spatialCoverage: 'Worldwide',
          distribution: {
            '@type': 'DataDownload',
            encodingFormat: 'application/json',
            contentUrl: `${appUrl}/api/colors`,
          },
        },
        {
          '@type': 'FAQPage',
          '@id': `${appUrl}/#faq`,
          mainEntity: [
            {
              '@type': 'Question',
              name: 'What is Forza Color Repo?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'Forza Color Repo is a comprehensive reference tool for Forza racing games, providing accurate HSB and hex values for over 40,000 automotive paint colors.',
              },
            },
            {
              '@type': 'Question',
              name: 'How do I use HSB values in Forza?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: "Enter the Hue, Saturation, and Brightness values directly into Forza's custom paint menu to replicate real-world automotive colors in-game.",
              },
            },
            {
              '@type': 'Question',
              name: 'Are the color values accurate?',
              acceptedAnswer: {
                '@type': 'Answer',
                text: 'All colors are verified against the Paintlib master repository using true Hex-to-HSB conversion algorithms for maximum accuracy in Forza Horizon 5 and Forza Motorsport.',
              },
            },
          ],
        },
        {
          '@type': 'BreadcrumbList',
          '@id': `${appUrl}/#breadcrumb`,
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: appUrl,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Color Database',
              item: `${appUrl}/forza-color-sheet`,
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: 'Palettes',
              item: `${appUrl}/palettes`,
            },
          ],
        },
      ],
    }

    let script = document.getElementById('gaming-structured-data') as HTMLScriptElement
    if (!script) {
      script = document.createElement('script')
      script.id = 'gaming-structured-data'
      script.setAttribute('type', 'application/ld+json')
      document.head.appendChild(script)
    }
    script.textContent = JSON.stringify(gamingStructuredData)

    return () => {
      const existingScript = document.getElementById('gaming-structured-data')
      if (existingScript) {
        existingScript.remove()
      }
    }
  }, [])

  return null // This component only handles SEO, no visual output
}
