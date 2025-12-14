import { expect, test } from '@playwright/test'
test.beforeEach(async ({ page }) => {
	await page.goto('/')
})

test.describe('Test have to be visible', () => {
	test('Should be visible Notification', async ({ page }) => {
		const locator = page.getByTestId('NotificationContentComponent')
		await expect(locator).toBeVisible()
	})
	test('Should be visible UserDropDownComponent', async ({ page }) => {
		const locator = page.getByTestId('UserDropDownComponent')
		await expect(locator).toBeVisible()
	})
	test('Should be visible HelpContentComponent', async ({ page }) => {
		const locator = page.getByTestId('HelpContentComponent')
		await expect(locator).toBeVisible()
	})
	test('Should be visible IntlDropDown', async ({ page }) => {
		const locator = page.getByTestId('IntlDropDownContentComponent')
		await expect(locator).toBeVisible()
	})
	test('Should be visible MenuIntlDropDownComponent when click chang Intl', async ({ page }) => {
		const locator = page.getByTestId('IntlDropDownContentComponent')
		await locator.click()
		const locatorMenuDropDown = page.getByTestId('MenuIntlDropDownComponent')
		await expect(locatorMenuDropDown).toBeVisible()
		await expect(page.getByText('EN - English')).toBeVisible()
		await expect(page.getByText('JA - 日本語')).toBeVisible()
	})
})
test.describe('Test to Have text', () => {
	test('Should be JA in IntlDropDown at the first time open', async ({ page }) => {
		const locator = page.getByTestId('IntlDropDownContentComponent')
		await expect(locator).toHaveText('JA')
	})
})
test.describe('Test event in Header Layout', () => {
	test.describe('Test Action click', () => {
		test('Should be Show or Hidden IntlDropDown when click btn change language', async ({ page }) => {
			const locator = page.getByTestId('IntlDropDownContentComponent')
			await locator.click()
			const locatorMenuDropDown = page.getByTestId('MenuIntlDropDownComponent')
			await expect(locatorMenuDropDown).toBeVisible()
			await locator.click()
			await expect(locatorMenuDropDown).toBeHidden()
		})
		test('Should be Hide MenuIntlDropDownComponent when click outside', async ({ page }) => {
			const locator = page.getByTestId('IntlDropDownContentComponent')
			await locator.click()
			const locatorMenuDropDown = page.getByTestId('MenuIntlDropDownComponent')
			await expect(locatorMenuDropDown).toBeVisible()
			await page.locator('header').click()
			await expect(locatorMenuDropDown).toBeHidden()
		})
		test('Should be change EN or JA in  IntlDropDown when choice Ja language or En language', async ({ page }) => {
			const locator = page.getByTestId('IntlDropDownContentComponent')
			await locator.click()
			await page.getByText('EN - English').click()
			await expect(locator).toHaveText('EN')

			await locator.click()
			await page.getByText('JA - 日本語').click()
			await expect(locator).toHaveText('JA')
		})
	})
})
