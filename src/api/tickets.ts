import { AxiosError } from 'axios'
import queryRetry from '@/configs/queryRetry'
import Restful from '@/configs/restful'
import { useInfiniteQuery, useQuery, useQueryClient, useMutation } from '@tanstack/react-query'
import {
	TAddTicketRequestContent,
	TAddTicketResponseContent,
	TGetSupportTicketResponseContent,
	TGetTicketsQuery,
	TGetTicketsResponseContent,
	TUpdateTicketMembersRequestContent,
	TUpdateTicketMembersResponseContent,
	TUpdateTicketRequestContent,
	TUpdateTicketResponseContent
} from '@/models'
import { queryClient } from '@/main'
import { ExternalClientPathsMap } from '@/configs/networkManager'

const { REACT_APP_INTERNAL_BACKEND_URL } = import.meta.env

export const DEFAULT_PAGE_LIMIT = 25

export const ticketPaths = Object.freeze({
	getTickets: `/v1/tickets`,
	getSupportTicketById: `/v1/tickets/{encodedTicketId}`,
	updateTicketMembers: `/v1/tickets/{encodedTicketId}/members`
}) satisfies Record<string, keyof ExternalClientPathsMap['internal']>

class Ticket extends Restful {
	public getTickets(params: TGetTicketsQuery) {
		return super.getRequest<TGetTicketsResponseContent>(params, { path: ticketPaths.getTickets })
	}
	public createTicket(request: TAddTicketRequestContent) {
		return super.postRequest<TAddTicketResponseContent>(request, {
			path: ticketPaths.getTickets,
			headers: { 'Content-Type': 'application/json' }
		})
	}

	// Method to update a support ticket
	public updateTicket(req: TUpdateTicketRequestContent, encodedTicketId: string) {
		return super.patchRequest<TUpdateTicketResponseContent>(req, {
			path: ticketPaths.getSupportTicketById.replace('{encodedTicketId}', encodedTicketId)
		})
	}

	// Method to get a support ticket by encoded Ticket Id
	public getTicketByEncodedTicketId(encodedTicketId: string) {
		return super.getRequest<TGetSupportTicketResponseContent>(
			{},
			{
				path: ticketPaths.getSupportTicketById.replace('{encodedTicketId}', encodedTicketId)
			}
		)
	}

	// Method to update ticket members
	public updateTicketMembers(req: TUpdateTicketMembersRequestContent, encodedTicketId: string) {
		return super.patchRequest<TUpdateTicketMembersResponseContent>(req, {
			path: ticketPaths.updateTicketMembers.replace('{encodedTicketId}', encodedTicketId)
		})
	}
}

export const ticketApi = new Ticket(REACT_APP_INTERNAL_BACKEND_URL)

export const useGetTickets = (params: TGetTicketsQuery, options?: { enabled: boolean }) => {
	return useInfiniteQuery({
		queryKey: ['tickets', params],
		queryFn: ({ pageParam }) =>
			ticketApi.getTickets({
				page: pageParam,
				limit: DEFAULT_PAGE_LIMIT,
				...params
			}),
		initialPageParam: 1,
		getNextPageParam: ({ count, limit, page }) => {
			return limit * page < count ? page + 1 : undefined
		},
		retry: queryRetry,
		staleTime: 0,
		gcTime: 0,
		...options
	})
}

export const useCreateTicket = () =>
	useMutation({
		mutationFn: (request: TAddTicketRequestContent) => ticketApi.createTicket(request),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ['ticket'] }),
		onError: error => {
			console.error('Error create Ticket:', error)
		},
		retry: queryRetry
	})

// Hook to update a support ticket
export const useUpdateTicket = () => {
	const queryClient = useQueryClient()

	return useMutation<
		TUpdateTicketResponseContent,
		AxiosError,
		{ req: TUpdateTicketRequestContent; encodedTicketId: string }
	>({
		mutationFn: ({ req, encodedTicketId }) => ticketApi.updateTicket(req, encodedTicketId),
		onSuccess: (_, { encodedTicketId }) => {
			queryClient.invalidateQueries({
				queryKey: ['supportTicket', encodedTicketId],
				refetchType: 'active'
			})
			queryClient.invalidateQueries({
				queryKey: ['tickets'],
				refetchType: 'active'
			})
		}
	})
}

// Hook to get a support ticket by Encoded Ticket ID
export const useGetTicketByEncodedTicketId = (encodedTicketId: string, options?: { enabled: boolean }) =>
	useQuery<TGetSupportTicketResponseContent, AxiosError>({
		queryKey: ['supportTicket', encodedTicketId],
		queryFn: () => ticketApi.getTicketByEncodedTicketId(encodedTicketId),
		retry: queryRetry,
		enabled: !!encodedTicketId,
		...options
	})

// Hook to update ticket members
export const useUpdateTicketMembers = () => {
	const queryClient = useQueryClient()

	return useMutation<
		TUpdateTicketMembersResponseContent,
		AxiosError,
		{ req: TUpdateTicketMembersRequestContent; encodedTicketId: string }
	>({
		mutationFn: ({ req, encodedTicketId }) => ticketApi.updateTicketMembers(req, encodedTicketId),
		onSuccess: (_, { encodedTicketId }) => {
			queryClient.invalidateQueries({
				queryKey: ['supportTicket', encodedTicketId],
				refetchType: 'active'
			})
			queryClient.invalidateQueries({
				queryKey: ['tickets'],
				refetchType: 'active'
			})
		}
	})
}
