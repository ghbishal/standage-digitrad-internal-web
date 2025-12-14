import { test as baseTest } from '@playwright/test'
import { initReactI18next } from 'react-i18next'
import EN from '../../src/i18n/en.json' assert { type: 'json' }
import JA from '../../src/i18n/ja.json' assert { type: 'json' }
import { createI18nFixture } from './createI18nFixture'

const en = EN,
	ja = JA

export const i18nFixture = createI18nFixture({
	plugins: [initReactI18next],
	options: {
		resources: {
			en: {
				translation: {
					...en
				}
			},
			ja: {
				translation: {
					...ja
				}
			}
		},
		lng: 'ja',
		fallbackLng: 'ja',
		supportedLngs: ['en', 'ja'],
		interpolation: {
			escapeValue: false // react already safes from xss => https://www.i18next.com/translation-function/interpolation#unescape
		},
		react: {
			useSuspense: false
		}
	}
})
export const test = baseTest.extend(i18nFixture)
