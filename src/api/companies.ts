import queryRetry from '@/configs/queryRetry'
import Restful from '@/configs/restful'
import { queryClient } from '@/main'
import {
	TAddCompanyRequestContent,
	TAddCompanyResponseContent,
	TCompanyListQuery,
	TEditCompanyRequestContent,
	TEditCompanyResponseContent,
	TEditFwdCompanyInfoRequestContent,
	TEditFwdCompanyInfoResponseContent,
	TEditRolesCompanyRequestContent,
	TEditRolesCompanyResponseContent,
	TGetCompanyByIdResponseContent,
	TGetCompanyListResponseContent,
	TGetFwdCompanyInfoResponseContent
} from '@/models'
import { useInfiniteQuery, useMutation, useQuery, UseQueryOptions } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { ExternalClientPathsMap } from '@/configs/networkManager'

const { REACT_APP_INTERNAL_BACKEND_URL } = import.meta.env

export const companyPaths = Object.freeze({
	getCompanies: `/v1/companies`,
	getCompanyByUuid: `/v1/companies/{uuid}/fwd`,
	addCompany: `/v1/companies`,
	editCompany: `/v1/companies/{sid}`,
	editRolesCompany: `/v1/companies/{uuid}/roles`,
	getFwdCompanyInfo: `/v1/companies/{uuid}/fwd`,
	editFwdCompanyInfo: `/v1/companies/{uuid}/forwarding`
}) satisfies Record<string, keyof ExternalClientPathsMap['internal']>

class Company extends Restful {
	public getCompanies(params: TCompanyListQuery) {
		return super.getRequest<TGetCompanyListResponseContent>(params, {
			path: companyPaths.getCompanies
		})
	}
	public getCompanyByUuid(uuid: string) {
		return super.getRequest<TGetCompanyByIdResponseContent>(
			{},
			{
				path: companyPaths.getCompanyByUuid.replace('{uuid}', uuid)
			}
		)
	}

	public addCompany(params: TAddCompanyRequestContent) {
		return super.postRequest<TAddCompanyResponseContent>(params, {
			path: companyPaths.addCompany
		})
	}
	public editCompany(sid: string, params: TEditCompanyRequestContent) {
		return super.patchRequest<TEditCompanyResponseContent>(params, {
			path: companyPaths.editCompany.replace('{sid}', sid)
		})
	}
	public editRolesCompany(uuid: string, params: TEditRolesCompanyRequestContent) {
		return super.putRequest<TEditRolesCompanyResponseContent>(params, {
			path: companyPaths.editRolesCompany.replace('{uuid}', uuid)
		})
	}

	public getFwdCompanyInfo(uuid: string) {
		return super.getRequest<TGetFwdCompanyInfoResponseContent>(
			{},
			{
				path: companyPaths.getFwdCompanyInfo.replace('{uuid}', uuid)
			}
		)
	}

	public editFwdCompanyInfo(uuid: string, params: TEditFwdCompanyInfoRequestContent) {
		return super.putRequest<TEditFwdCompanyInfoResponseContent>(params, {
			path: companyPaths.editFwdCompanyInfo.replace('{uuid}', uuid)
		})
	}
}

export const companyApi = new Company(REACT_APP_INTERNAL_BACKEND_URL)

export const useGetCompanies = (params: TCompanyListQuery, options?: { enabled: boolean }) =>
	useInfiniteQuery({
		queryKey: ['companies', params],
		queryFn: ({ pageParam }) => companyApi.getCompanies({ page: pageParam, ...params }),
		initialPageParam: 1,
		getNextPageParam: ({ count, limit, page }) => {
			return limit * page < count ? page + 1 : undefined
		},
		retry: queryRetry,
		staleTime: Infinity,
		gcTime: 0,
		...options
	})

export const useSearchCompanies = (params: TCompanyListQuery, options?: { enabled: boolean }) =>
	useQuery({
		queryKey: ['searchCompanies', params],
		queryFn: () => companyApi.getCompanies(params),
		retry: queryRetry,
		staleTime: Infinity,
		gcTime: 0,
		...options
	})
export const useGetCompanyByNamePartial = (
	params: TCompanyListQuery,
	options?: Partial<
		UseQueryOptions<TGetCompanyListResponseContent, AxiosError, TGetCompanyListResponseContent, unknown[]>
	>
) =>
	useQuery({
		queryKey: ['companies', params],
		queryFn: () => companyApi.getCompanies({ page: 1, ...params }),
		retry: queryRetry,
		...options
	})

export const useAddCompany = () =>
	useMutation({
		mutationFn: (request: TAddCompanyRequestContent) => companyApi.addCompany(request),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ['companies'] })
	})

export const useEditCompany = (sid: string) =>
	useMutation({
		mutationFn: (request: TEditCompanyRequestContent) => companyApi.editCompany(sid, request),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ['searchCompanies'] })
	})

export const useEditRolesCompany = (uuid: string) =>
	useMutation({
		mutationFn: (request: TEditRolesCompanyRequestContent) => companyApi.editRolesCompany(uuid, request),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ['searchCompanies'] })
	})

export const useGetFwdCompany = (uuid: string, options?: { enabled: boolean }) =>
	useQuery({
		queryKey: ['fwdCompany', uuid],
		queryFn: () => companyApi.getFwdCompanyInfo(uuid),
		retry: queryRetry,
		...options
	})
export const useEditFwdCompany = (uuid: string) =>
	useMutation({
		mutationFn: (request: TEditFwdCompanyInfoRequestContent) => companyApi.editFwdCompanyInfo(uuid, request),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ['fwdCompany'] })
	})
