import { test, expect, type Page } from '@playwright/test'

async function generateTune(page: Page) {
  await page.getByPlaceholder('Search manufacturer...').fill('Porsche')
  await page.getByPlaceholder('Search model...').fill('911')
  await page.getByRole('button', { name: /Generate Tune/ }).click()
  await expect(page.getByTestId('tune-results')).toBeVisible({ timeout: 15000 })
}

test.describe('TuneForge - Current UI Flows', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('forza-tutorial-seen', 'true')
      localStorage.setItem('forza-spray-seen', 'true')
    })
    await page.goto('/tuneforge')
  })

  test('page loads and shows input form', async ({ page }) => {
    await expect(page.getByTestId('tune-input')).toBeVisible({ timeout: 15000 })
    await expect(page.getByPlaceholder('Search manufacturer...')).toBeVisible()
  })

  test('entering make and model enables generate button', async ({ page }) => {
    await page.getByPlaceholder('Search manufacturer...').fill('Porsche')
    await page.getByPlaceholder('Search model...').fill('911')
    await expect(page.getByRole('button', { name: /Generate Tune/ })).toBeEnabled()
  })

  test('generating a tune shows results', async ({ page }) => {
    await generateTune(page)
    await expect(page.getByTestId('tune-results')).toContainText(/pressure|spring|alignment/i)
  })

  test('tune tabs are present in output', async ({ page }) => {
    await generateTune(page)

    for (const tab of [
      'Tires',
      'Gearing',
      'Alignment',
      'Antiroll Bars',
      'Springs',
      'Damping',
      'Aero',
    ]) {
      await expect(page.getByRole('button', { name: tab, exact: true })).toBeVisible()
    }
  })

  test('PaintLab opens from the output menu and returns to results', async ({ page }) => {
    await generateTune(page)

    await page.getByRole('button', { name: '☰' }).click()
    await page.getByText('PaintLab', { exact: true }).click()

    await expect(page.getByText('PAINT LAB', { exact: true })).toBeVisible()
    await expect(page.getByText('FORZA HSB', { exact: true })).toBeVisible()
    await page.locator('input[type="text"]').fill('#123456')
    const hsb = page.getByText('FORZA HSB', { exact: true }).locator('..').getByText(/H:/)
    await expect(hsb).toContainText(/S:/)
    await page.getByRole('button', { name: 'Save Color' }).click()
    await expect(page.getByText(/#123456/)).toBeVisible()

    await page.getByRole('button', { name: /Back/ }).click()
    await expect(page.getByTestId('tune-results')).toBeVisible()
  })
})
