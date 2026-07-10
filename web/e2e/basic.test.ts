import { test, expect } from '@playwright/test'

test('should load the workspace page', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.logo-text')).toContainText('灵犀')
})

test('should have search input', async ({ page }) => {
  await page.goto('/')
  const searchInput = page.locator('input[placeholder="搜索灵感..."]')
  await expect(searchInput).toBeVisible()
})

test('should navigate to graph page', async ({ page }) => {
  await page.goto('/')
  await page.click('text=知识图谱')
  await expect(page).toHaveURL(/graph/)
})

test('should have sidebar navigation', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.sidebar')).toBeVisible()
  await expect(page.locator('.nav-section').first()).toBeVisible()
})