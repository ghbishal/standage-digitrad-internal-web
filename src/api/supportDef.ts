import Restful from '@/configs/restful'
import { useMutation, useQuery } from '@tanstack/react-query'
import queryRetry from '@/configs/queryRetry'
import { AxiosError } from 'axios'
import { ExternalClientPathsMap } from '@/configs/networkManager'
import {
	TGetLanguagesResponseContent,
	TGetPrioritiesResponseContent,
	TGetProjectsResponseContent,
	TGetStatusesResponseContent,
	TGetTicketTypesResponseContent,
	TPostFilesPermanentResponseContent
} from '@/models/support'
import { queryClient } from '@/main'

const { REACT_APP_SUPPORT_BACKEND_URL } = import.meta.env

export const supportDefPaths = Object.freeze({
	getProjects: '/v1/definitions/projects',
	getTicketTypes: '/v1/definitions/ticket-types',
	getPriorities: '/v1/definitions/priorities',
	getStatuses: '/v1/definitions/statuses',
	getLanguages: '/v1/definitions/languages',
	makeFilesPermanent: '/v1/files/permanent'
}) satisfies Record<string, keyof ExternalClientPathsMap['support']>

class SupportDef extends Restful {
	public getProjects(langId: number) {
		return super.getRequest<TGetProjectsResponseContent>(
			{
				langId
			},
			{
				path: supportDefPaths.getProjects
			}
		)
	}
	public getTicketTypes(langId: number) {
		return super.getRequest<TGetTicketTypesResponseContent>(
			{
				langId
			},
			{
				path: supportDefPaths.getTicketTypes
			}
		)
	}
	public getPriorities(langId: number) {
		return super.getRequest<TGetPrioritiesResponseContent>(
			{
				langId
			},
			{
				path: supportDefPaths.getPriorities
			}
		)
	}
	public getStatuses(langId: number) {
		return super.getRequest<TGetStatusesResponseContent>(
			{
				langId
			},
			{
				path: supportDefPaths.getStatuses
			}
		)
	}
	public getLanguages() {
		return super.getRequest<TGetLanguagesResponseContent>(
			{},
			{
				path: supportDefPaths.getLanguages
			}
		)
	}

	public makeFilesPermanent(tempFileToAdd: { sid: string }[]) {
		return super.postRequest<TPostFilesPermanentResponseContent>(
			{ tempFileToAdd },
			{
				path: supportDefPaths.makeFilesPermanent
			}
		)
	}
}

export const supportDefApi = new SupportDef(REACT_APP_SUPPORT_BACKEND_URL)

export const useGetProjects = (langId: number, options?: { enabled: boolean }) =>
	useQuery<TGetProjectsResponseContent, AxiosError, TGetProjectsResponseContent>({
		queryKey: ['projects', langId],
		queryFn: () => supportDefApi.getProjects(langId),
		retry: queryRetry,
		staleTime: Infinity,
		gcTime: Infinity,
		...options
	})
export const useGetTicketTypes = (langId: number, options?: { enabled: boolean }) =>
	useQuery<TGetTicketTypesResponseContent, AxiosError, TGetTicketTypesResponseContent>({
		queryKey: ['ticketTypes', langId],
		queryFn: () => supportDefApi.getTicketTypes(langId),
		retry: queryRetry,
		staleTime: Infinity,
		gcTime: Infinity,
		...options
	})
export const useGetPriorities = (langId: number, options?: { enabled: boolean }) =>
	useQuery<TGetPrioritiesResponseContent, AxiosError, TGetPrioritiesResponseContent>({
		queryKey: ['priorities', langId],
		queryFn: () => supportDefApi.getPriorities(langId),
		retry: queryRetry,
		staleTime: Infinity,
		gcTime: Infinity,
		...options
	})

export const useGetStatuses = (langId: number, options?: { enabled: boolean }) =>
	useQuery<TGetStatusesResponseContent, AxiosError, TGetStatusesResponseContent>({
		queryKey: ['statuses', langId],
		queryFn: () => supportDefApi.getStatuses(langId),
		retry: queryRetry,
		staleTime: Infinity,
		gcTime: Infinity,
		...options
	})

export const useGetLanguages = (options?: { enabled: boolean }) =>
	useQuery<TGetLanguagesResponseContent, AxiosError, TGetLanguagesResponseContent>({
		queryKey: ['languages'],
		queryFn: () => supportDefApi.getLanguages(),
		retry: queryRetry,
		staleTime: Infinity,
		gcTime: Infinity,
		...options
	})

export const useMakeFilesPermanent = () =>
	useMutation({
		mutationFn: (request: { tempFileToAdd: { sid: string }[] }) =>
			supportDefApi.makeFilesPermanent(request.tempFileToAdd),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ['makeFilesPermanent'] })
	})
