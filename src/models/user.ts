import { TApiRequestContent, TApiRequestParameters, TApiResponseContent } from '@standage-jp/digitrad-ui/apiSdk'
import { userPaths } from '@/api'
import { ExternalClientPathsMap } from '@/configs/networkManager'

export type TGetUserListResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof userPaths.getUsers,
	'get'
>
export type TUserList = TGetUserListResponseContent['rows']
export type TUserDetail = TUserList[0]
export type TGetUserListRequestParameters = TApiRequestParameters<
	ExternalClientPathsMap['internal'],
	typeof userPaths.getUsers,
	'get'
>
export type TGetUserListQuery = NonNullable<NonNullable<TGetUserListRequestParameters>['query']>
export type TUserListSortBy = NonNullable<TGetUserListQuery>['sortBy']

export type TAddUserRequestContent = TApiRequestContent<
	ExternalClientPathsMap['internal'],
	typeof userPaths.addUser,
	'post'
>
export type TAddUserResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof userPaths.addUser,
	'post'
>

export type TEditUserRequestContent = TApiRequestContent<
	ExternalClientPathsMap['internal'],
	typeof userPaths.editUser,
	'patch'
>
export type TEditUserResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof userPaths.editUser,
	'patch'
>

export type TEditRolesUserRequestContent = TApiRequestContent<
	ExternalClientPathsMap['internal'],
	typeof userPaths.editRolesUser,
	'put'
>
export type TEditRolesUserResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof userPaths.editRolesUser,
	'put'
>
