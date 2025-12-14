import { expect, test } from '@playwright/test'
test.beforeEach(async ({ page }) => {
	await page.goto('/')
})
test('Should be visible footer', async ({ page }) => {
	await expect(page.getByTestId('footerId')).toBeVisible()
})
test('Should be have text', async ({ page }) => {
	await expect(page.getByTestId('footerId')).toHaveText('Copyright © 2022, STANDAGE, Inc.')
})
