import { TApiRequestContent, TApiRequestParameters, TApiResponseContent } from '@standage-jp/digitrad-ui/apiSdk'
import { ExternalClientPathsMap } from '@/configs/networkManager'
import { systemNoticePaths } from '@/api/systemNotice'

export type TGetMaintenancesResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof systemNoticePaths.getMaintenances,
	'get'
>
export type TGetMaintenancesRequestParameters = TApiRequestParameters<
	ExternalClientPathsMap['internal'],
	typeof systemNoticePaths.getMaintenances,
	'get'
>
export type TGetMaintenancesRequestQuery = NonNullable<TGetMaintenancesRequestParameters>['query']

export type TCreateUpcomingMaintenanceRequestContent = TApiRequestContent<
	ExternalClientPathsMap['internal'],
	typeof systemNoticePaths.upcomingMaintenance,
	'post'
>

export type TStartMaintenanceRequestContent = TApiRequestContent<
	ExternalClientPathsMap['internal'],
	typeof systemNoticePaths.startMaintenance,
	'post'
>

export type TGetOtherNoticesResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof systemNoticePaths.getOtherNotices,
	'get'
>
export type TGetOtherNoticesRequestParameters = TApiRequestParameters<
	ExternalClientPathsMap['internal'],
	typeof systemNoticePaths.getOtherNotices,
	'get'
>
export type TGetOtherNoticesRequestQuery = NonNullable<TGetOtherNoticesRequestParameters>['query']

export type TCreateNoticeRequestContent = TApiRequestContent<
	ExternalClientPathsMap['internal'],
	typeof systemNoticePaths.getOtherNotices,
	'post'
>

export type TEditNoticeRequestParameters = TApiRequestParameters<
	ExternalClientPathsMap['internal'],
	typeof systemNoticePaths.editNotice,
	'patch'
>
export type TEditNoticeRequestContent = TApiRequestContent<
	ExternalClientPathsMap['internal'],
	typeof systemNoticePaths.editNotice,
	'patch'
>

export type TDeleteNoticeRequestParamters = TApiRequestParameters<
	ExternalClientPathsMap['internal'],
	typeof systemNoticePaths.editNotice,
	'delete'
>
