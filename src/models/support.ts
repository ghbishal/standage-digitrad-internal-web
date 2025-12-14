import { supportDefPaths } from '@/api/supportDef'
import { ExternalClientPathsMap } from '@/configs/networkManager'
import { TApiResponseContent } from '@standage-jp/digitrad-ui/apiSdk'

export type TGetProjectsResponseContent = TApiResponseContent<
	ExternalClientPathsMap['support'],
	typeof supportDefPaths.getProjects,
	'get'
>

export type TGetTicketTypesResponseContent = TApiResponseContent<
	ExternalClientPathsMap['support'],
	typeof supportDefPaths.getTicketTypes,
	'get'
>

export type TGetPrioritiesResponseContent = TApiResponseContent<
	ExternalClientPathsMap['support'],
	typeof supportDefPaths.getPriorities,
	'get'
>

export type TGetStatusesResponseContent = TApiResponseContent<
	ExternalClientPathsMap['support'],
	typeof supportDefPaths.getStatuses,
	'get'
>

export type TGetLanguagesResponseContent = TApiResponseContent<
	ExternalClientPathsMap['support'],
	typeof supportDefPaths.getLanguages,
	'get'
>
export type TGetLanguages = TGetLanguagesResponseContent
export type TGetLanguage = TGetLanguages[0]

export type TPostFilesPermanentResponseContent = TApiResponseContent<
	ExternalClientPathsMap['support'],
	typeof supportDefPaths.makeFilesPermanent,
	'post'
>
