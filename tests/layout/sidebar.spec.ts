import { expect } from '@playwright/test'
import { test } from '../config/i18nFixture'

test.beforeEach(async ({ page }) => {
	await page.goto('/')
})

test.describe('Test have to be visible', async () => {
	test('Should be visible Sidebar', async ({ page }) => {
		const locator = page.getByTestId('SideBarComponent')
		await expect(locator).toBeVisible()
	})

	test('Should be visible btn like dashboard, project, concierge, master', async ({ page }) => {
		const dashboard = page.getByTestId('DASHBOARD')
		await expect(dashboard).toBeVisible()

		const project = page.getByTestId('PROJECT')
		await expect(project).toBeVisible()

		const concierge = page.getByTestId('CONCIERGE')
		await expect(concierge).toBeVisible()

		const master = page.getByTestId('MASTER')
		await expect(master).toBeVisible()
	})
})
test.describe('Test to have text', async () => {
	test('Should be have text JA when JA language', async ({ page, i18n }) => {
		await expect(page.getByTestId('IntlDropDownContentComponent')).toHaveText('JA')
		await expect(page.getByTestId('DASHBOARD')).toHaveText(i18n.t('layout.main.sidebar.dashboard'))
		await expect(page.getByTestId('PROJECT')).toHaveText(i18n.t('layout.main.sidebar.project'))
		await expect(page.getByTestId('CONCIERGE')).toHaveText(i18n.t('layout.main.sidebar.concierge'))
		await expect(page.getByTestId('MASTER')).toHaveText(i18n.t('layout.main.sidebar.master'))
	})
})

test.describe('Test event Sidebar choice another status', async () => {
	test('Should be change status when click another btn', async ({ page }) => {
		await page.getByTestId('PROJECT').click()
		await expect(page.getByTestId('PROJECT')).toHaveClass(/tw-bg-primary-base/)

		await page.getByTestId('CONCIERGE').click()
		await expect(page.getByTestId('CONCIERGE')).toHaveClass(/tw-bg-primary-base/)

		await page.getByTestId('MASTER').click()
		await expect(page.getByTestId('MASTER')).toHaveClass(/tw-bg-primary-base/)
	})
})
