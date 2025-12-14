import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { BodyRow, DefaultComp, HeaderItem, RowData, TableSortStatus } from '@standage-jp/digitrad-ui'
import UserAvatar from '@standage-jp/digitrad-ui/Molecules/UserAvatar'

import { IClientTicket } from './useGetTicketsTransform'
import { OverFlowTextEllipsisWithTooltip } from '@/views/common/components/OverFlowTextEllipsisWithTooltip'
import { ProjectAndTicketTypesBadge } from '../components/ProjectAndTicketTypesBadge'
import { TicketStatus } from '../components/TicketStatus'
import { DEFAULT_EMPTY_STRING, useSearch } from '@/utilities'
import { useTicketTableStore } from '../store/state'
import { ColoredBadge } from '../components/ColorBadge'
import { TGetTicketsQuery } from '@/models'
import { FollowUpDate } from '../components/FollowUpDate'

interface DataComps {
	[key: string]: DefaultComp
}

interface UseTicketsTableResult {
	data: RowData[]
	dataComps: DataComps
	headers: Partial<HeaderItem>[]
	tableSortStatus: TableSortStatus
	onUpdateSort: (value: TableSortStatus) => void
}

export const useTicketsTable = (tableData: IClientTicket[] = []): UseTicketsTableResult => {
	const { t } = useTranslation()
	const { defaultTableQuery, setDefaultTableQuery } = useTicketTableStore()
	const { query, setQuery } = useSearch({
		defaultValues: defaultTableQuery,
		onSetQuery: newQuery => {
			setDefaultTableQuery(newQuery)
		}
	})

	const dataComps: DataComps = useMemo(
		() => ({
			TEXT_TOOLTIP_OVERFLOW: OverFlowTextEllipsisWithTooltip as unknown as DefaultComp,
			user: UserAvatar as unknown as DefaultComp,
			ticketTypes: ProjectAndTicketTypesBadge as unknown as DefaultComp,
			ticketStatus: TicketStatus as unknown as DefaultComp,
			colorBadge: ColoredBadge as unknown as DefaultComp,
			followUpDate: FollowUpDate as unknown as DefaultComp
		}),
		[]
	)
	const generateData = (data: IClientTicket[]) => {
		return data.map(
			({
				encodedTicketId,
				ticketMembers,
				ticketType,
				title,
				priority,
				project,
				ticketStatus,
				followUpDate,
				memo,
				lastMessageMainChatTs,
				lastMessageStandageChatTs
			}) => {
				const rowList: BodyRow = [
					{
						cellId: '1',
						text: encodedTicketId
					},
					{
						cellId: '2',
						componentType: 'TEXT_TOOLTIP_OVERFLOW',
						propsData: { text: title }
					},
					{
						cellId: '3',
						componentType: 'colorBadge',
						propsData: {
							label: priority?.label,
							value: priority?.value,
							type: 'priority'
						}
					},
					{
						cellId: '4',
						componentType: 'ticketStatus',
						propsData: {
							statusData: ticketStatus
						}
					},
					{
						cellId: '5',
						componentType: 'colorBadge',
						propsData: {
							label: project?.label,
							value: project?.value,
							type: 'project'
						}
					},
					{
						cellId: '6',
						isMaxContent: true,
						componentType: 'colorBadge',
						propsData: {
							label: ticketType?.label,
							value: ticketType?.value,
							type: 'ticketType'
						}
					},
					{
						cellId: '7',
						isMaxContent: true,
						componentType: 'user',
						propsData: {
							avatar: ticketMembers?.requester?.photo ?? '',
							avatarSize: 24,
							firstName: ticketMembers?.requester?.firstName,
							lastName: ticketMembers?.requester?.lastName,
							showCompany: ticketMembers?.requester?.company?.companyName,
							showName: ticketMembers?.requester?.firstName,
							companyName: ticketMembers?.requester?.company?.companyName,
							className: 'tw-flex tw-items-center tw-gap-2 [&_*]:tw-text-positive-normal'
						}
					},
					{
						cellId: '8',
						componentType: ticketMembers?.assignee?.firstName && ticketMembers?.assignee?.lastName ? 'user' : '',
						propsData:
							ticketMembers?.assignee?.firstName && ticketMembers?.assignee?.lastName
								? {
										avatar: ticketMembers?.assignee?.photo ?? '',
										avatarSize: 24,
										firstName: ticketMembers?.assignee?.firstName,
										lastName: ticketMembers?.assignee?.lastName,
										showCompany: ticketMembers?.assignee?.company?.companyName,
										showName: ticketMembers?.assignee?.firstName,
										companyName: ticketMembers?.assignee?.company?.companyName,
										className: 'tw-flex tw-items-center tw-gap-2 [&_*]:tw-text-positive-normal'
									}
								: { text: DEFAULT_EMPTY_STRING }
					},
					{
						cellId: '9',
						text: followUpDate ? followUpDate : '',
						isMaxContent: true,
						componentType: 'followUpDate',
						propsData: {
							followUpDate: followUpDate,
							memo: memo
						}
					},
					{
						cellId: '10',
						isMaxContent: true,
						text: lastMessageMainChatTs
					},
					{
						cellId: '11',
						text: lastMessageStandageChatTs ?? DEFAULT_EMPTY_STRING
					}
				]
				return { id: encodedTicketId, rowList }
			}
		)
	}

	const headers: Partial<HeaderItem>[] = [
		{
			field: 'ticketId',
			position: 'start',
			title: t('ticket.list.table.ticket_id'),
			widthRange: [87, 87],
			hasSort: true,
			config: {
				isHoverTitle: true
			}
		},
		{
			field: 'title',
			position: 'start',
			title: t('ticket.list.table.title'),
			widthRange: [300, 300]
		},
		{
			field: 'priority',
			position: 'start',
			title: t('ticket.list.table.priority'),
			widthRange: [70, 70]
		},
		{
			field: 'status',
			position: 'start',
			title: t('ticket.list.table.status'),
			widthRange: [170, 170]
		},
		{
			field: 'project',
			position: 'start',
			title: t('ticket.list.table.project'),
			widthRange: [120, 120]
		},
		{
			field: 'ticketType',
			position: 'start',
			title: t('ticket.list.table.ticket_type'),
			widthRange: [120, 120]
		},
		{
			field: 'requester',
			position: 'start',
			title: t('ticket.list.table.requester'),
			widthRange: [149, 149]
		},
		{
			field: 'assignee',
			position: 'start',
			title: t('ticket.list.table.assignee'),
			widthRange: [149, 149]
		},
		{
			field: 'followUpDate',
			position: 'start',
			title: t('ticket.list.table.follow_up_date'),
			hasSort: true,
			widthRange: [200, 200]
		},
		{
			field: 'lastMessageMainChatTs',
			position: 'start',
			hasSort: true,
			title: t('ticket.list.table.last_message_main_chat_ts'),
			widthRange: [120, 120]
		},
		{
			field: 'lastMessageStandageChatTs',
			position: 'start',
			hasSort: true,
			title: t('ticket.list.table.last_message_standage_chat_ts'),
			widthRange: [120, 120]
		}
	]
	const tableSortStatus = useMemo(() => {
		const sortStatus = query.sortOrder === 'asc' ? 1 : 2
		return {
			field: query.sortBy as string,
			sortStatus: sortStatus as 0 | 1 | 2
		}
	}, [query.sortBy, query.sortOrder])

	const onUpdateSort = useCallback(
		(value: { field: string; sortStatus: number }) => {
			const { field: sortBy, sortStatus } = value
			setQuery({
				...query,
				sortBy: sortBy as TGetTicketsQuery['sortBy'],
				sortOrder: sortStatus === 1 ? 'asc' : 'desc'
			})
		},
		[query, setQuery]
	)
	return {
		data: tableData.length > 0 ? generateData(tableData) : [],
		dataComps,
		headers,
		tableSortStatus,
		onUpdateSort
	}
}
