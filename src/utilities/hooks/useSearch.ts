import queryString from 'query-string'
import { useCallback, useMemo } from 'react'
import type { NavigateOptions } from 'react-router'
import { useLocation, useNavigate } from 'react-router'
import type { AnyObject, ObjectSchema } from 'yup'

export type SearchOptions<TData extends AnyObject> = {
	schema?: ObjectSchema<TData>
	defaultValues?: TData
	onSetQuery?: (params: TData) => void
}

const useSearch = <TData extends AnyObject>(options?: SearchOptions<TData>) => {
	const { search, pathname } = useLocation()
	const { schema, defaultValues, onSetQuery } = options || {}
	const navigate = useNavigate()

	const parsedQuery = useMemo(() => {
		const query = queryString.parse(search, { parseBooleans: true, arrayFormat: 'bracket' })
		const combineQuery = { ...defaultValues, ...query } as TData
		if (schema) {
			return schema.cast(query)
		}
		return combineQuery
	}, [defaultValues, schema, search])

	const setQuery = useCallback(
		(params: TData, navigateOptions?: NavigateOptions) => {
			navigate({
				pathname,
				search: queryString.stringify(params, {
					skipEmptyString: true,
					skipNull: true,
					arrayFormat: 'bracket'
				}),
				...navigateOptions
			})
			onSetQuery?.(params)
		},
		[navigate, onSetQuery, pathname]
	)

	return { query: parsedQuery, setQuery }
}

export default useSearch
