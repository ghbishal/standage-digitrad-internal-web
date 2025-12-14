import { useMemo } from 'react'
import dayjs from 'dayjs'
import { InfiniteData } from '@tanstack/react-query'
import { DEFAULT_EMPTY_STRING, getLocalizedTitle, getLangId } from '@/utilities'
import {
	ISelectOption,
	TGetTicketsResponseContent,
	TTicketDetail,
	TTicketList,
	TTicketDetailWithMultilingualTitle
} from '@/models'
import { useGetTIcketOptions } from './useGetTicketOptionsTransform'
import { useCurrentUser } from '@/api'
import { useTranslation } from 'react-i18next'

export type IClientTicket = {
	id: number
	encodedTicketId: string
	title?: string
	ticketType?: ISelectOption | null
	project?: ISelectOption | null
	priority?: ISelectOption | null
	ticketStatus?: ISelectOption | null
	ticketMembers?: TTicketDetail['ticketMembers']
	followUpDate: string | null
	memo: string | null
	lastMessageMainChatTs: string
	lastMessageStandageChatTs: string
}

export type IClientGetTickets = {
	tickets: IClientTicket[]
	ticketsOrigin: TTicketList
}

interface IGetTicketsTransformResponse {
	data: IClientGetTickets
	isLoading: boolean
}

export const useGetTicketsTransform = (
	getTickets?: InfiniteData<TGetTicketsResponseContent | undefined>
): IGetTicketsTransformResponse => {
	const { projects, ticketTypes, priorities, statuses, loading } = useGetTIcketOptions()
	const { data: currentUser } = useCurrentUser()
	const { i18n } = useTranslation()
	const langId = getLangId(i18n.language)

	const transformReference = (options?: ISelectOption[], id?: number | null): ISelectOption | null => {
		if (!options || !id) return null
		return options.find(item => item.value === id) ?? null
	}

	const { tickets, ticketsOrigin } = useMemo(() => {
		const infiniteTickets = structuredClone(getTickets)?.pages?.flatMap(page => page?.rows ?? []) ?? []

		return {
			tickets: infiniteTickets.map((ticket: TTicketDetailWithMultilingualTitle) => {
				const {
					ticketId,
					encodedTicketId,
					ticketMembers,
					title,
					titleEn,
					titleJa,
					ticketTypeIds,
					statusId,
					projectId,
					priorityId,
					lastMessageMainChatTs,
					lastMessageStandageChatTs
				} = ticket

				let followUpDate = null
				let memo = null
				const assignee = ticketMembers?.assignee
				const otherMembers = ticketMembers?.otherMembers
				if (assignee && assignee.uuid === currentUser?.uuid) {
					followUpDate = assignee.followUpDate ? dayjs(assignee.followUpDate).format('YYYY-MM-DD HH:mm') : null
					memo = assignee.memo ?? null
				} else if (otherMembers?.length) {
					const member = otherMembers.find(m => m.uuid === currentUser?.uuid)
					if (member) {
						memo = member.memo ?? null
						followUpDate = member.followUpDate ? dayjs(member.followUpDate).format('YYYY-MM-DD HH:mm') : null
					}
				}

				// Get localized title based on user's language
				const localizedTitle = getLocalizedTitle({ title, titleEn, titleJa }, langId)

				return {
					id: ticketId,
					encodedTicketId,
					ticketMembers: ticketMembers,
					title: localizedTitle || DEFAULT_EMPTY_STRING,
					ticketType: transformReference(ticketTypes, ticketTypeIds?.[0]),
					ticketStatus: transformReference(statuses, statusId),
					project: transformReference(projects, projectId),
					priority: transformReference(priorities, priorityId),
					lastMessageMainChatTs: lastMessageMainChatTs
						? dayjs(lastMessageMainChatTs).format('YYYY/MM/DD H:mm')
						: DEFAULT_EMPTY_STRING,
					lastMessageStandageChatTs: lastMessageStandageChatTs
						? dayjs(lastMessageStandageChatTs).format('YYYY/MM/DD H:mm')
						: DEFAULT_EMPTY_STRING,
					followUpDate: followUpDate,
					memo: memo
				}
			}),
			ticketsOrigin: infiniteTickets
		}
	}, [getTickets, projects, ticketTypes, priorities, statuses, currentUser?.uuid, langId])

	return {
		data: {
			tickets,
			ticketsOrigin
		},
		isLoading: loading
	}
}
