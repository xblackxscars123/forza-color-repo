'use client'

import ClientOnly from '@/components/system/ClientOnly'
import MobileColorDash from '@/components/mobile/MobileColorDash'

export default function MobileDashPage() {
  return (
    <ClientOnly>
      <MobileColorDash />
    </ClientOnly>
  )
}
