import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SetterOrUpdater } from 'recoil'

function usePermalinkSearch<T>(query: T, setParams: SetterOrUpdater<T>) {
	const [isChecking, setIsChecking] = useState(true)
	const [searchParams, setSearchParams] = useSearchParams()
	// Update url search param when query updated
	useEffect(() => {
		if (query && typeof query === 'object' && !Array.isArray(query) && !isChecking) {
			setSearchParams(currParam => {
				for (const [key, value] of Object.entries(query)) {
					if (value !== '' && value !== undefined && value !== null && !Array.isArray(value)) {
						currParam.set(key, value.toString())
					} else if (Array.isArray(value) && value.length) {
						currParam.set(key, value.join(','))
					} else {
						currParam.delete(key)
					}
				}
				return currParam
			})
		}
	}, [query, isChecking, setIsChecking, setSearchParams])

	// Set params value based on search Params
	useEffect(() => {
		if (searchParams.size && isChecking) {
			setParams(currParams => {
				const newParams = structuredClone(currParams)
				if (newParams && typeof newParams === 'object' && !Array.isArray(newParams)) {
					Object.keys(newParams).forEach(key => {
						const newKeyValue = searchParams.get(key)
						if (newKeyValue) {
							// eslint-disable-next-line no-extra-semi
							;(newParams as Record<string, unknown>)[key] = newKeyValue.includes(',')
								? newKeyValue.split(',')
								: newKeyValue
						}
					})
				}
				return newParams
			})
			setIsChecking(false)
		} else if (isChecking) {
			setIsChecking(false)
		}
	}, [isChecking, searchParams, setParams])

	return {
		isChecking
	}
}

// Zustand Specific Hook
function usePermalinkSearchZustand<T>(query: T, setParams: (updater: (state: T) => T) => void) {
	const [isChecking, setIsChecking] = useState(true)
	const [searchParams, setSearchParams] = useSearchParams()

	// Update URL search params when query is updated
	useEffect(() => {
		if (query && typeof query === 'object' && !Array.isArray(query) && !isChecking) {
			setSearchParams(currParam => {
				for (const [key, value] of Object.entries(query)) {
					if (value !== '' && value !== undefined && value !== null && !Array.isArray(value)) {
						currParam.set(key, value.toString())
					} else if (Array.isArray(value) && value.length) {
						currParam.set(key, value.join(','))
					} else {
						currParam.delete(key)
					}
				}
				return currParam
			})
		}
	}, [query, isChecking, setSearchParams])

	// Set params value based on search params
	useEffect(() => {
		if (searchParams.size && isChecking) {
			setParams(currParams => {
				const newParams = structuredClone(currParams)
				if (newParams && typeof newParams === 'object' && !Array.isArray(newParams)) {
					Object.keys(newParams).forEach(key => {
						const newKeyValue = searchParams.get(key)

						if (newKeyValue) {
							// eslint-disable-next-line no-extra-semi
							;(newParams as Record<string, unknown>)[key] = newKeyValue.includes(',')
								? newKeyValue.split(',')
								: newKeyValue
						}
					})
				}
				return newParams
			})
			setIsChecking(false)
		} else if (isChecking) {
			setIsChecking(false)
		}
	}, [isChecking, searchParams, setParams])

	return { isChecking }
}

export { usePermalinkSearch, usePermalinkSearchZustand }
