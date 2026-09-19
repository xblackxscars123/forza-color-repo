import { test } from '@playwright/test'
test('capture generate error', async ({ page }) => {
  const errs: string[] = []
  page.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE: ' + m.text()) })
  page.on('pageerror', e => errs.push('PAGEERROR: ' + e.message))
  await page.goto('/tuneforge', { waitUntil: 'networkidle' })
  await page.locator('input[placeholder="Search manufacturer..."]').fill('Porsche')
  await page.locator('input[placeholder="Search model..."]').fill('911')
  await page.waitForTimeout(1000)
  const btn = page.locator('button:has-text("Generate Tune")')
  const count = await btn.count()
  console.log('BUTTON COUNT:', count)
  for (let i = 0; i < count; i++) {
    console.log(`BTN[${i}] TEXT:`, await btn.nth(i).textContent(), 'DISABLED:', await btn.nth(i).isDisabled())
  }
  await btn.nth(0).click({ force: true })
  await page.waitForTimeout(8000)
  const stripped = await page.evaluate(() => document.body.innerText)
  console.log('BODY_TEXT:', stripped.slice(0, 4000))
  console.log('ERRORS:', JSON.stringify(errs))
})