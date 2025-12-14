import { adminDefPaths } from '@/api'
import { ExternalClientPathsMap } from '@/configs/networkManager'
import { TApiResponseContent } from '@standage-jp/digitrad-ui/apiSdk'

export type TGetUserRoles = TApiResponseContent<
	ExternalClientPathsMap['admin'],
	typeof adminDefPaths.getUserRoles,
	'get'
>

export type TGetCompanyRoles = TApiResponseContent<
	ExternalClientPathsMap['admin'],
	typeof adminDefPaths.getCompanyRoles,
	'get'
>
