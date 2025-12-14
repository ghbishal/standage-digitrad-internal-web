import {
	Fixtures,
	PlaywrightTestArgs,
	PlaywrightTestOptions,
	PlaywrightWorkerArgs,
	PlaywrightWorkerOptions
} from '@playwright/test'
import { i18n, TFunction } from 'i18next'
import { I18nPlaywrightOptions, initI18n } from './i18n'

export type I18nPlaywrightFixture = {
	i18n: i18n
	t: TFunction
}

export const createI18nFixture = ({
	plugins = [],
	options = {},
	cache = true,
	auto = true
}: I18nPlaywrightOptions): Fixtures<
	I18nPlaywrightFixture,
	PlaywrightWorkerArgs & PlaywrightWorkerOptions,
	PlaywrightTestArgs & PlaywrightTestOptions,
	PlaywrightWorkerArgs & PlaywrightWorkerOptions
> => {
	return {
		i18n: [
			// eslint-disable-next-line no-empty-pattern
			async ({}, use) => {
				const i18nInitialized = await initI18n({ plugins, options, cache })
				await use(i18nInitialized)
			},
			{ auto }
		],
		t: async ({ i18n }, use) => {
			await use(i18n.t)
		}
	}
}
