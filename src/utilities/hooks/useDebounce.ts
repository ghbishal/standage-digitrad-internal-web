import { useMemo } from 'react'
import { debounce } from 'lodash'

export function useDebounce(callback: (...args: any[]) => void, delay: number) {
	const debounceFn = useMemo(
		() =>
			debounce((...args) => {
				callback(...args)
			}, delay),
		[callback, delay]
	)

	return debounceFn
}
