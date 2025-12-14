import { useTranslation } from 'react-i18next'

import {
	FilterDisplayAssigneeRenderer,
	FilterDisplayOtherMemberRenderer,
	FilterDisplayPriorityRenderer,
	FilterDisplayProjectRenderer,
	FilterDisplayRequesterRenderer,
	FilterDisplayStatusRenderer,
	FilterDisplayTicketTypeRenderer
} from '../components/TIcketTableFilterItems'
import { FilterMenuOption } from '@standage-jp/digitrad-ui/Control/FilterMenu'
import { TicketFilterMenu } from '../components/TicketSearch'

export const useGetTicketFilterControlOptions = () => {
	const { t } = useTranslation()
	const options: FilterMenuOption<TicketFilterMenu>[] = [
		{
			title: t('ticket.filter.title.project'),
			label: 'projectIds',
			heading: t('ticket.filter.header.project'),
			data: [
				{
					value: '',
					label: 'projectIds'
				}
			],
			displayDataRender: FilterDisplayProjectRenderer,
			isShowExclude: false
		},
		{
			title: t('ticket.filter.title.ticket_type'),
			label: 'ticketTypeIds',
			heading: t('ticket.filter.header.ticket_type'),
			data: [
				{
					value: '',
					label: 'ticketTypeIds'
				}
			],
			displayDataRender: FilterDisplayTicketTypeRenderer,
			isShowExclude: false
		},
		{
			title: t('ticket.filter.title.status'),
			label: 'statusIds',
			heading: t('ticket.filter.header.status'),
			data: [
				{
					value: '',
					label: 'statusIds'
				}
			],
			displayDataRender: FilterDisplayStatusRenderer,
			isShowExclude: false
		},
		{
			title: t('ticket.filter.title.priority'),
			label: 'priorityIds',
			heading: t('ticket.filter.header.priority'),
			data: [
				{
					value: '',
					label: 'priorityIds'
				}
			],
			displayDataRender: FilterDisplayPriorityRenderer,
			isShowExclude: false
		},
		{
			title: t('ticket.filter.title.requester'),
			label: 'requesters',
			heading: t('ticket.filter.header.requester'),
			data: [
				{
					value: '',
					label: 'requester'
				}
			],
			displayDataRender: FilterDisplayRequesterRenderer,
			isShowExclude: false
		},
		{
			title: t('ticket.filter.title.assignee'),
			label: 'assignees',
			heading: t('ticket.filter.header.assignee'),
			data: [
				{
					value: '',
					label: 'assignee'
				}
			],

			displayDataRender: FilterDisplayAssigneeRenderer,
			isShowExclude: false
		},
		{
			title: t('ticket.filter.title.other_members'),
			label: 'otherMembers',
			heading: t('ticket.filter.header.other_members'),
			data: [
				{
					value: '',
					label: 'otherMembers'
				}
			],
			displayDataRender: FilterDisplayOtherMemberRenderer,
			isShowExclude: false
		}
	]
	return {
		ticketSearchFilterControlOptions: options
	}
}
