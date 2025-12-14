import { ticketPaths } from '@/api'
import { ExternalClientPathsMap } from '@/configs/networkManager'
import { TApiRequestContent, TApiRequestParameters, TApiResponseContent } from '@standage-jp/digitrad-ui/apiSdk'

export type TGetTicketsResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof ticketPaths.getTickets,
	'get'
>
export type TTicketList = TGetTicketsResponseContent['rows']
export type TTicketDetail = TTicketList[0]

/**
 * Represents a multilingual text object that may contain titles in different languages.
 * Backend returns title fields in available languages (EN and JA).
 */
export interface IMultilingualTitle {
	title?: string | null
	titleEn?: string | null
	titleJa?: string | null
}

/**
 * Extended ticket detail type that includes multilingual title fields.
 * These fields are returned by the backend API for displaying titles in different languages.
 */
export type TTicketDetailWithMultilingualTitle = TTicketDetail & {
	titleEn?: string | null
	titleJa?: string | null
}

export type TGetTicketsRequestParameters = TApiRequestParameters<
	ExternalClientPathsMap['internal'],
	typeof ticketPaths.getTickets,
	'get'
>
export type TGetTicketsQuery = NonNullable<NonNullable<TGetTicketsRequestParameters>['query']>
export type TGetTicketsTableQuery = TGetTicketsQuery & {
	searchText?: string
	searchType?: string
}

export type TAddTicketRequestContent = TApiRequestContent<
	ExternalClientPathsMap['internal'],
	typeof ticketPaths.getTickets,
	'post'
>
export type TAddTicketResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof ticketPaths.getTickets,
	'post'
>

export type TUpdateTicketRequestContent = TApiRequestContent<
	ExternalClientPathsMap['internal'],
	typeof ticketPaths.getSupportTicketById,
	'patch'
>

export type TUpdateTicketResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof ticketPaths.getSupportTicketById,
	'patch'
>

export type TUpdateTicketMembersRequestContent = TApiRequestContent<
	ExternalClientPathsMap['internal'],
	typeof ticketPaths.updateTicketMembers,
	'patch'
>

export type TUpdateTicketMembersResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof ticketPaths.updateTicketMembers,
	'patch'
>

export type TGetSupportTicketResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof ticketPaths.getSupportTicketById,
	'get'
>
export type TSupportTicketAssignee = NonNullable<TGetSupportTicketResponseContent['ticketMembers']['assignee']>

export type TUpdateSupportTicketRequestPayload = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof ticketPaths.getSupportTicketById,
	'patch'
>
