import { DefaultComp, HeaderItem, RowData } from '@standage-jp/digitrad-ui'
import { useMemo } from 'react'
import { InfiniteData } from '@tanstack/react-query'
import { TGetMaintenancesResponseContent } from '@/models/systemNotice'
import Badge from '@standage-jp/digitrad-ui/Atoms/Badge'
import dayjs from 'dayjs'
import { DEFAULT_EMPTY_STRING } from '@/utilities'
import { EVENT_TYPE_ID_STATUS } from '../constants'
import { useTranslation } from 'react-i18next'

export const useMaintenanceTable = (infiniteData?: InfiniteData<TGetMaintenancesResponseContent>) => {
	const { t } = useTranslation()
	const dataComps: Record<string, DefaultComp> = useMemo(
		() => ({
			badge: Badge as unknown as DefaultComp
		}),
		[]
	)

	const data = useMemo(() => {
		const list = infiniteData?.pages.flatMap(data => data.events) ?? []
		return list.map(item => {
			const { duration, start, $by } = item.extra ?? {}
			const { eventTypeId, createdAt } = item
			const { name } = $by as { _pk: string; name: string }

			let startTime = typeof start === 'string' ? dayjs(start).format('YYYY/MM/DD - HH:mm') : DEFAULT_EMPTY_STRING
			if (eventTypeId === 29) {
				startTime = dayjs(createdAt).format('YYYY/MM/DD - HH:mm')
			}
			return {
				id: `${item.id}`,
				rowList: [
					{
						cellId: '1',
						text: dayjs(createdAt).format('YYYY/MM/DD - HH:mm')
					},
					{
						cellId: '2',
						text: `${item.eventTypeId}`,
						componentType: 'badge',
						propsData: {
							children: item.eventTypeId ? EVENT_TYPE_ID_STATUS[item.eventTypeId]?.name : undefined,
							color: item.eventTypeId ? EVENT_TYPE_ID_STATUS[item.eventTypeId]?.color : undefined
						}
					},
					{
						cellId: '3',
						text: name ?? DEFAULT_EMPTY_STRING
					},
					{
						cellId: '3',
						text: startTime,
						isMaxContent: true
					},
					{
						cellId: '4',
						text:
							typeof duration === 'number'
								? `${item?.extra?.duration} ${t('system_notices.minutes')}`
								: DEFAULT_EMPTY_STRING
					}
				]
			} satisfies RowData
		})
	}, [infiniteData?.pages, t])

	const headers = useMemo(
		() =>
			[
				{
					title: t('system_notices.created_date_time'),
					field: 'createdAt',
					widthRange: [170]
				},
				{
					title: t('system_notices.event_type'),
					field: 'eventTypeId',
					widthRange: [80]
				},
				{
					title: t('system_notices.triggered_by'),
					field: 'triggerBy',
					widthRange: [170]
				},
				{
					title: t('system_notices.scheduled_for'),
					field: 'schedule',
					widthRange: [320, '100%']
				},
				{
					title: t('system_notices.duration'),
					field: 'duration',
					widthRange: [170]
				}
			] satisfies HeaderItem[],
		[t]
	)

	return {
		headers,
		data,
		dataComps
	}
}
