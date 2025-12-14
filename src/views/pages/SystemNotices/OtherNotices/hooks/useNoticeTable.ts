import { DefaultComp, HeaderItem, RowData } from '@standage-jp/digitrad-ui'
import { useMemo } from 'react'
import { InfiniteData } from '@tanstack/react-query'
import Badge from '@standage-jp/digitrad-ui/Atoms/Badge'
import { TGetOtherNoticesResponseContent } from '@/models/systemNotice'
import { DEFAULT_EMPTY_STRING } from '@/utilities'
import ItemActions from '../components/ItemActions'
import { OverFlowTextEllipsisWithTooltip } from '@/views/common/components/OverFlowTextEllipsisWithTooltip'
import { PRIORITY_STATUS_COLOR, TOPIC_TO_TEXT_MAP } from '../constants'
import { useTranslation } from 'react-i18next'
import { tokenInstance } from '@/configs/networkManager'

export const useNoticeTable = (
	infiniteData?: InfiniteData<TGetOtherNoticesResponseContent>,
	props?: {
		onDelete: (eventId: number) => Promise<void>
	}
) => {
	const { t } = useTranslation()
	const { onDelete } = props ?? {}
	const dataComps: Record<string, DefaultComp> = useMemo(
		() => ({
			badge: Badge as unknown as DefaultComp,
			itemActions: ItemActions as unknown as DefaultComp,
			textWithTooltip: OverFlowTextEllipsisWithTooltip as unknown as DefaultComp
		}),
		[]
	)

	const list = useMemo(() => infiniteData?.pages.flatMap(data => data.events) ?? [], [infiniteData?.pages])

	const data = useMemo(() => {
		return list.map((item, index) => {
			const { $by } = item.extra ?? {}
			const { _pk, name } = $by as { _pk: string; name: string }
			const isDeleteable = _pk === tokenInstance.getCurrentUserUuid()
			return {
				id: `${index}`,
				rowList: [
					{
						cellId: '1',
						text:
							item.topic && t(TOPIC_TO_TEXT_MAP[item.topic])
								? t(TOPIC_TO_TEXT_MAP[item.topic])
								: item.topic ?? DEFAULT_EMPTY_STRING
					},
					{
						cellId: '2',
						componentType: 'badge',
						propsData: {
							children: item?.priority,
							color: PRIORITY_STATUS_COLOR[(item.priority as keyof typeof PRIORITY_STATUS_COLOR) ?? 'LOW']
						}
					},
					{
						cellId: '3',
						text: name ?? DEFAULT_EMPTY_STRING
					},
					{
						cellId: '4',
						componentType: 'textWithTooltip',
						propsData: {
							text: item.message,
							isMarkdown: true
						}
					},
					{
						cellId: '5',
						...(isDeleteable
							? {
									componentType: 'itemActions',
									propsData: {
										onClickDelete: () => {
											if (window.confirm('Are you sure you want to delete this?')) {
												onDelete?.(item.id)
											}
										}
									}
								}
							: {
									text: ''
								})
					}
				]
			} satisfies RowData
		})
	}, [list, onDelete, t])

	const headers = useMemo(
		() =>
			[
				{
					title: t('system_notices.choice_of_app'),
					field: 'date',
					widthRange: [170]
				},
				{
					title: t('system_notices.priority'),
					field: 'priority',
					widthRange: [80]
				},
				{
					title: t('system_notices.sender'),
					field: 'sender',
					widthRange: [170]
				},
				{
					title: t('system_notices.notice_message'),
					field: 'message',
					widthRange: [320, '100%']
				},
				{
					title: '',
					field: 'action',
					widthRange: [32],
					position: 'center'
				}
			] satisfies HeaderItem[],
		[t]
	)

	return {
		list,
		headers,
		data,
		dataComps
	}
}
