import { tagPaths } from '@/api'
import { ExternalClientPathsMap } from '@/configs/networkManager'
import { TApiRequestContent, TApiRequestParameters, TApiResponseContent } from '@standage-jp/digitrad-ui/apiSdk'

export type TGetTagsResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof tagPaths.getTags,
	'get'
>

export type TGetTagsResponse = NonNullable<TGetTagsResponseContent>['rows']

export type TGetTagsRequestParameters = TApiRequestParameters<
	ExternalClientPathsMap['internal'],
	typeof tagPaths.getTags,
	'get'
>
export type TGetTagsQuery = NonNullable<TGetTagsRequestParameters>['query']

export type TGetTagByIdResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof tagPaths.getTagById,
	'get'
>
export type TTagTranslations = NonNullable<TGetTagByIdResponseContent['translations']>
export type TTagTranslation = TTagTranslations[0]

export type TCreateTagRequestContent = TApiRequestContent<
	ExternalClientPathsMap['internal'],
	typeof tagPaths.createTag,
	'post'
>
export type TCreateTagResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof tagPaths.createTag,
	'post'
>

export type TUpdateTagRequestContent = TApiRequestContent<
	ExternalClientPathsMap['internal'],
	typeof tagPaths.updateTag,
	'put'
>
export type TUpdateTagResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof tagPaths.updateTag,
	'put'
>
