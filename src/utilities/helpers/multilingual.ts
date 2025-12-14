import { LANGUAGE_ID } from '@/utilities/constants'
import { IMultilingualTitle } from '@/models/ticket'

/**
 * Gets the appropriate title based on the user's current language preference.
 * Falls back to the original title if the translation is not available.
 *
 * @param titleData - An object containing title in multiple languages
 * @param langId - The language ID (1 for JA, 2 for EN)
 * @returns The title in the user's language if available, otherwise the original title
 *
 * @example
 * const ticket = { title: 'Original', titleEn: 'English', titleJa: '日本語' };
 * const title = getLocalizedTitle(ticket, LANGUAGE_ID.EN); // Returns 'English'
 * const titleJa = getLocalizedTitle(ticket, LANGUAGE_ID.JA); // Returns '日本語'
 */
export const getLocalizedTitle = (titleData: IMultilingualTitle, langId: number): string => {
	if (!titleData) return ''

	// Map language ID to the corresponding title field
	const languageTitleMap: Record<number, keyof IMultilingualTitle> = {
		[LANGUAGE_ID.JA]: 'titleJa',
		[LANGUAGE_ID.EN]: 'titleEn'
	}

	const titleKey = languageTitleMap[langId]
	const localizedTitle =
		titleKey && titleData[titleKey] !== null && titleData[titleKey] !== undefined ? titleData[titleKey] : null

	// Return localized title if available, otherwise fall back to original title
	return localizedTitle ?? titleData.title ?? ''
}

/**
 * Gets an available title for tooltip display.
 * Returns the first non-null title from available language fields, prioritizing the alternate language.
 *
 * @param titleData - An object containing title in multiple languages
 * @param langId - The current language ID (1 for JA, 2 for EN)
 * @returns A title in the alternate language if available, or null if none available
 *
 * @example
 * const ticket = { title: 'Original', titleEn: 'English', titleJa: '日本語' };
 * // When viewing in Japanese (langId = 1):
 * const original = getOriginalTitle(ticket, LANGUAGE_ID.JA); // Returns 'English' (the alternate language)
 * // When viewing in English (langId = 2):
 * const original2 = getOriginalTitle(ticket, LANGUAGE_ID.EN); // Returns '日本語' (the alternate language)
 */
export const getOriginalTitle = (titleData: IMultilingualTitle, langId: number): string | null => {
	if (!titleData) return null

	// Return the alternate language title (opposite of current language)
	if (langId === LANGUAGE_ID.JA) {
		// Viewing in Japanese, show English if available
		if (titleData.titleEn !== null && titleData.titleEn !== undefined) {
			return titleData.titleEn
		}
	} else if (langId === LANGUAGE_ID.EN) {
		// Viewing in English, show Japanese if available
		if (titleData.titleJa !== null && titleData.titleJa !== undefined) {
			return titleData.titleJa
		}
	}

	// No alternate language available
	return null
}
