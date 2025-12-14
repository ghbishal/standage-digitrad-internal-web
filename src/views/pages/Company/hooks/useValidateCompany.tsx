import { useGetCompanyByNamePartial } from '@/api'
import { useState, useEffect } from 'react'

export const useIsCompanyNameExist = ({
	name,
	uuid,
	type = 'companyName',
	options
}: {
	name: string
	uuid: string
	type: 'companyName' | 'shortName'
	options?: {
		enabled: boolean
	}
}) => {
	const [debouncedCompanyName, setDebouncedCompanyName] = useState<string>('')
	const typingDelay = 500 // milliseconds

	useEffect(() => {
		const handler = setTimeout(() => {
			setDebouncedCompanyName(name)
		}, typingDelay)
		return () => {
			clearTimeout(handler)
		}
	}, [name, typingDelay])

	const { data, isLoading } = useGetCompanyByNamePartial(
		type === 'shortName'
			? {
					shortName: [name],
					limit: 2
				}
			: { namePartial: name, limit: 2 },
		{
			queryKey: ['companies', type, debouncedCompanyName],
			enabled: options ? options.enabled && !!debouncedCompanyName : !!debouncedCompanyName,
			// Given 0 cache time as soon as queryKey updated remove all previous state
			gcTime: 0,
			staleTime: 0
		}
	)

	if (!data)
		return {
			isExist: false,
			isLoading
		}

	return {
		isExist:
			data.rows.length > 1 || (data.rows.length === 1 && data.rows[0].uuid !== uuid && data.rows[0][type] === name),
		isLoading
	}
}
