'use client'

import { redirect } from 'next/navigation'

// This page redirects legacy /forza-color-sheet SEO traffic to Forza Color Repo
export default function ForzaColorSheetPage() {
  redirect('/?utm_source=forza-color-sheet&utm_medium=seo')
}
