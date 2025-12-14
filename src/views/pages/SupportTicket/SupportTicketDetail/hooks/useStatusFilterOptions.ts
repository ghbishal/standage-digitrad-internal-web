import { buildStatusOptions } from '@/utilities/helpers/common'
import { useMemo } from 'react'

export function useStatusFilterOptions<T>(
	ticketStatusId: number | undefined,
	statusList: T[],
	getId: (item: T) => number,
	getLabel: (item: T) => string
) {
	return useMemo(() => {
		return buildStatusOptions(ticketStatusId, statusList, getId, getLabel)
	}, [ticketStatusId, statusList, getId, getLabel])
}
