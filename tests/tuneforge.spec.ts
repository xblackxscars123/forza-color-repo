import { test, expect } from '@playwright/test'

test.describe('TuneForge - Current UI Flows', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('forza-tutorial-seen', 'true')
      localStorage.setItem('forza-spray-seen', 'true')
    })
    await page.goto('/tuneforge')
  })

  test('page loads and shows input form', async ({ page }) => {
    await expect(page.locator('[data-testid="tune-input"]')).toBeVisible({ timeout: 15000 })
    await expect(page.locator('input[placeholder="Search manufacturer..."]')).toBeVisible()
  })

  test('entering make and model enables generate button', async ({ page }) => {
    const makeInput = page.locator('input[placeholder="Search manufacturer..."]')
    const modelInput = page.locator('input[placeholder="Search model..."]')
    const generateBtn = page.locator('button:has-text("Generate Tune")')

    await makeInput.fill('Porsche')
    await modelInput.fill('911')
    await expect(generateBtn).toBeEnabled()
  })

  test('generating a tune shows results', async ({ page }) => {
    await page.locator('input[placeholder="Search manufacturer..."]').fill('Porsche')
    await page.locator('input[placeholder="Search model..."]').fill('911')
    await page.locator('button:has-text("Generate Tune")').click()

    await expect(page.locator('[data-testid="tune-results"]')).toBeVisible({ timeout: 15000 })
    await expect(page.locator('[data-testid="tune-results"]')).toContainText(/pressure|spring|alignment/i)
  })

  test('tune tabs are present in output', async ({ page }) => {
    await page.locator('input[placeholder="Search manufacturer..."]').fill('Porsche')
    await page.locator('input[placeholder="Search model..."]').fill('911')
    await page.locator('button:has-text("Generate Tune")').click()
    await expect(page.locator('[data-testid="tune-results"]')).toBeVisible({ timeout: 15000 })

    const text = await page.locator('[data-testid="tune-results"]').innerText()
    expect(/tires|gearing|springs|antiroll|damping|aero/i.test(text)).toBe(true)
  })
})
