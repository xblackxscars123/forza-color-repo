import { test, expect } from '@playwright/test'

/**
 * TuneForge e2e — critical user flows against the current UI.
 *
 * The page has been upgraded to a client-side TuneLab-style builder with a
 * "Car Garage" gallery powered by the real 902-car database served by
 * /api/tuneforge/cars (enriched from app/data/master_database.json). These
 * tests cover: page + gallery load, real-DB rendering + search, and selecting
 * a car generating a valid tune with in-game-enterable values.
 */
test.describe('TuneForge - Critical User Flows', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tuneforge')
  })

  test('tuneforge page loads and the car garage appears', async ({ page }) => {
    await expect(page.locator('[data-testid="car-gallery"]')).toBeVisible({ timeout: 15000 })
    // The gallery is populated from the real car database, not a hardcoded seed.
    await expect(page.locator('[data-testid="car-link"]').first()).toBeVisible({ timeout: 15000 })
  })

  test('car gallery is populated from the real database', async ({ page }) => {
    await expect(page.locator('[data-testid="car-gallery"]')).toBeVisible({ timeout: 15000 })
    // Wait until the DB fetch resolves and rows render.
    await expect(page.locator('[data-testid="car-link"]').first()).toBeVisible({ timeout: 15000 })
    const count = await page.locator('[data-testid="car-link"]').count()
    expect(count).toBeGreaterThan(100) // well beyond the old 5-car seed
  })

  test('searching the garage filters by manufacturer', async ({ page }) => {
    const gallery = page.locator('[data-testid="car-gallery"]')
    await gallery.getByPlaceholder('Search vehicles...').fill('Ferrari')
    const rows = page.locator('[data-testid="car-link"][data-make="Ferrari"]')
    await expect(rows.first()).toBeVisible({ timeout: 10000 })
    const count = await rows.count()
    expect(count).toBeGreaterThan(0)
  })

  test('selecting a car generates a valid tune', async ({ page }) => {
    await expect(page.locator('[data-testid="car-link"]').first()).toBeVisible({ timeout: 15000 })
    await page.locator('[data-testid="car-link"]').first().click()

    // Selecting a car should switch to the output screen with a generated tune.
    await expect(page.locator('[data-testid="tune-results"]')).toBeVisible({ timeout: 15000 })

    // The output renders concrete, in-game-enterable tuning values (pressure, springs…).
    await expect(page.locator('[data-testid="tune-results"]')).toContainText(/pressure/i)
  })

  test('tune tabs are present in the output', async ({ page }) => {
    await expect(page.locator('[data-testid="car-link"]').first()).toBeVisible({ timeout: 15000 })
    await page.locator('[data-testid="car-link"]').first().click()
    await expect(page.locator('[data-testid="tune-results"]')).toBeVisible({ timeout: 15000 })
    // The tune pages (Tires / Gearing / Springs / Antiroll / Damping / Aero…) exist.
    const text = await page.locator('[data-testid="tune-results"]').innerText()
    expect(/tires/i.test(text) || /gearing/i.test(text) || /springs/i.test(text)).toBe(true)
  })
})