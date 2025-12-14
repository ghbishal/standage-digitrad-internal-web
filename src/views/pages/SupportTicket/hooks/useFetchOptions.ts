import { DropdownOption } from '@standage-jp/digitrad-ui'
import { useMemo } from 'react'

/**
 * Custom hook that converts fetched data into a dropdown-compatible format.
 *
 * @param fetcher - Function to fetch data based on language ID, should return an object containing an array of items with `id` and `content`.
 * @param langId - ID of the current language, used as a parameter for the fetcher function.
 * @returns - An array of transformed options for use in dropdown components.
 *
 * @example
 * const langId = 1; // Japanese language
 * const options = useFetchOptions(useGetProjects, langId);
 * // Returns: [{ value: 1, label: 'Forwarding' }, { value: 2, label: 'Payment' }]
 */

export const useFetchOptions = (
	fetcher: (langId: number) => { data?: Array<{ id: number; content: string }> },
	langId: number
): DropdownOption[] => {
	const { data = [] } = fetcher(langId)

	return useMemo(() => data.map(({ id, content }) => ({ value: id.toString(), label: content, name: content })), [data])
}
