import queryRetry from '@/configs/queryRetry'
import Restful from '@/configs/restful'
import { queryClient } from '@/main'
import {
	TAddUserRequestContent,
	TAddUserResponseContent,
	TEditRolesUserRequestContent,
	TEditRolesUserResponseContent,
	TEditUserRequestContent,
	TEditUserResponseContent,
	TGetUserListQuery,
	TGetUserListResponseContent
} from '@/models'
import { useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query'
import { ExternalClientPathsMap } from '@/configs/networkManager'
import { useCurrentUser } from '@standage-jp/digitrad-ui/hooks'

const { REACT_APP_INTERNAL_BACKEND_URL } = import.meta.env

export const userPaths = Object.freeze({
	getUsers: '/v1/users',
	addUser: '/v1/users',
	editUser: '/v1/users/{sid}',
	editRolesUser: '/v1/users/{uuid}/roles'
}) satisfies Record<string, keyof ExternalClientPathsMap['internal']>

class Users extends Restful {
	public getUsers(params: TGetUserListQuery) {
		return super.getRequest<TGetUserListResponseContent>(params, {
			path: userPaths.getUsers
		})
	}
	public addUser(params: TAddUserRequestContent) {
		return super.postRequest<TAddUserResponseContent>(params, {
			path: userPaths.addUser
		})
	}
	public editUser(sid: string, params: TEditUserRequestContent) {
		return super.patchRequest<TEditUserResponseContent>(params, {
			path: userPaths.editUser.replace('{sid}', sid)
		})
	}

	public editRolesUser(uuid: string, params: TEditRolesUserRequestContent) {
		return super.putRequest<TEditRolesUserResponseContent>(params, {
			path: userPaths.editRolesUser.replace('{uuid}', uuid)
		})
	}
}

export const userApi = new Users(REACT_APP_INTERNAL_BACKEND_URL)

export const useGetUsers = (params: TGetUserListQuery, options?: { enabled: boolean }) => {
	if (params?.orgUnitSid === '') {
		delete params.orgUnitSid
	}

	if (params?.joinCompanyStartTs === null) {
		delete params.joinCompanyStartTs
	}

	if (params?.joinCompanyEndTs === null) {
		delete params.joinCompanyEndTs
	}

	return useInfiniteQuery({
		queryKey: ['users', params],
		queryFn: ({ pageParam }) => userApi.getUsers({ page: pageParam, ...params }),
		initialPageParam: 1,
		getNextPageParam: ({ count, limit, page }) => {
			return limit * page < count ? page + 1 : undefined
		},
		retry: queryRetry,
		staleTime: Infinity,
		gcTime: 0,
		...options
	})
}

export const useAddUser = () =>
	useMutation({
		mutationFn: (request: TAddUserRequestContent) => userApi.addUser(request),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] })
	})

export const useGetUserBySid = (sid: string, params?: TGetUserListQuery, options?: { enabled: boolean }) =>
	useQuery({
		queryKey: ['user', sid],
		queryFn: () => userApi.getUsers({ page: 1, limit: 1, sids: [sid], ...params }),
		retry: queryRetry,
		...options
	})

export const useGetUserByEmail = (params: TGetUserListQuery, options?: { enabled: boolean }) =>
	useQuery({
		queryKey: ['user', params],
		queryFn: () => userApi.getUsers({ page: 1, limit: 1, ...params }),
		retry: queryRetry,
		...options
	})

export const useEditUser = (sid: string) => {
	const { data: currentUser, refetch: refetchCurrentUser } = useCurrentUser()
	return useMutation({
		mutationFn: (request: TEditUserRequestContent) => userApi.editUser(sid, request),
		onSuccess: () => {
			if (currentUser?.sid === sid) {
				refetchCurrentUser()
			}
			queryClient.invalidateQueries({ queryKey: ['user'] })
		}
	})
}

export const useEditRolesUser = (uuid: string) =>
	useMutation({
		mutationFn: (request: TEditRolesUserRequestContent) => userApi.editRolesUser(uuid, request),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ['user'] })
	})
