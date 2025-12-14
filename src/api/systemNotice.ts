import Restful from '@/configs/restful'
import {
	TCreateNoticeRequestContent,
	TCreateUpcomingMaintenanceRequestContent,
	TDeleteNoticeRequestParamters,
	TEditNoticeRequestContent,
	TEditNoticeRequestParameters,
	TGetMaintenancesRequestQuery,
	TGetMaintenancesResponseContent,
	TGetOtherNoticesRequestQuery,
	TGetOtherNoticesResponseContent,
	TStartMaintenanceRequestContent
} from '@/models/systemNotice'
import { useInfiniteQuery, useMutation } from '@tanstack/react-query'

const { REACT_APP_INTERNAL_BACKEND_URL } = import.meta.env

const internalApi = new Restful(REACT_APP_INTERNAL_BACKEND_URL)

export const systemNoticePaths = Object.freeze({
	getMaintenances: '/v1/system-notices/maintenances',
	upcomingMaintenance: '/v1/system-notices/maintenances/upcoming',
	startMaintenance: '/v1/system-notices/maintenances/started',
	endMaintenance: '/v1/system-notices/maintenances/ended',
	getOtherNotices: '/v1/system-notices/other-info',
	editNotice: '/v1/system-notices/other-info/{eventId}'
})

export const useGetMaintenances = (params?: TGetMaintenancesRequestQuery) => {
	return useInfiniteQuery({
		queryKey: ['me', 'maintenances', params],
		queryFn: ({ pageParam }) =>
			internalApi.getRequest<TGetMaintenancesResponseContent>(
				{
					...pageParam
				},
				{
					path: systemNoticePaths.getMaintenances
				}
			),
		initialPageParam: {
			_limit: 50,
			_sort: 'id-desc',
			_page: 1,
			...params
		},
		getNextPageParam: (lastPage, _, lastPageParam) => {
			const hasMore = lastPage['_.events']?.more
			if (hasMore && lastPageParam._page) {
				return {
					...lastPageParam,
					_page: lastPageParam._page + 1
				}
			}
			return undefined
		}
	})
}

export const useCreateUpcomingMaintenance = () =>
	useMutation({
		mutationFn: (payload: TCreateUpcomingMaintenanceRequestContent) =>
			internalApi.postRequest(payload, {
				path: systemNoticePaths.upcomingMaintenance
			})
	})

export const useStartMaintenance = () =>
	useMutation({
		mutationFn: (payload: TStartMaintenanceRequestContent) =>
			internalApi.postRequest(payload, {
				path: systemNoticePaths.startMaintenance
			})
	})

export const useEndMaintenance = () =>
	useMutation({
		mutationFn: () =>
			internalApi.postRequest(
				{},
				{
					path: systemNoticePaths.endMaintenance
				}
			)
	})

export const useGetOtherNotices = (params?: TGetOtherNoticesRequestQuery) => {
	return useInfiniteQuery({
		queryKey: ['me', 'other-notices', params],
		queryFn: ({ pageParam }) =>
			internalApi.getRequest<TGetOtherNoticesResponseContent>(
				{
					...pageParam
				},
				{
					path: systemNoticePaths.getOtherNotices
				}
			),
		initialPageParam: {
			_limit: 10,
			_page: 1,
			_sort: 'id-desc',
			...params
		},
		getNextPageParam: (lastPage, _, lastPageParam) => {
			if (lastPage['_.events']?.more && lastPageParam._page) {
				return {
					...lastPageParam,
					_page: lastPageParam._page + 1
				}
			}
			return undefined
		}
	})
}

export const useCreateNotice = () =>
	useMutation({
		mutationFn: (payload: TCreateNoticeRequestContent) =>
			internalApi.postRequest(payload, {
				path: systemNoticePaths.getOtherNotices
			})
	})

export const useEditNotice = () =>
	useMutation({
		mutationFn: ({ eventId, ...payload }: TEditNoticeRequestParameters['path'] & TEditNoticeRequestContent) =>
			internalApi.patchRequest(payload, {
				path: systemNoticePaths.editNotice.replace('{eventId}', `${eventId}`)
			})
	})

export const useDeleteNotice = () =>
	useMutation({
		mutationFn: ({ eventId }: TDeleteNoticeRequestParamters['path']) =>
			internalApi.deleteRequest(
				{},
				{
					path: systemNoticePaths.editNotice.replace('{eventId}', `${eventId}`)
				}
			)
	})
