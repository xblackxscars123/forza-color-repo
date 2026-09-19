import { test } from '@playwright/test'
test('dump overlay', async ({ page }) => {
  const errs: string[] = []
  page.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE: ' + m.text()) })
  page.on('pageerror', e => errs.push('PAGEERROR: ' + e.message))
  await page.goto('/tuneforge')
  await page.locator('input[placeholder="Search manufacturer..."]').fill('Porsche')
  await page.locator('input[placeholder="Search model..."]').fill('911')
  await page.locator('button:has-text("Generate Tune")').click({ force: true })
  await page.waitForTimeout(2000)
  const stripped = (await page.content()).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  console.log('OVERLAY:', stripped.slice(0, 3000))
  console.log('ERRORS:', JSON.stringify(errs))
})