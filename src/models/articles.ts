import { articlePaths } from '@/api'
import { TApiRequestContent, TApiRequestParameters, TApiResponseContent } from '@standage-jp/digitrad-ui/apiSdk'
import { ExternalClientPathsMap } from '@/configs/networkManager'

export type TCreateArticleResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof articlePaths.createArticle,
	'post'
>
export type TCreateArticleRequestContent = TApiRequestContent<
	ExternalClientPathsMap['internal'],
	typeof articlePaths.createArticle,
	'post'
>

export type TCreateArticleInLanguageResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof articlePaths.createArticleInLanguage,
	'post'
>
export type TCreateArticleInLanguageRequestContent = TApiRequestContent<
	ExternalClientPathsMap['internal'],
	typeof articlePaths.createArticleInLanguage,
	'post'
>

export type TUpdateArticleResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof articlePaths.updateArticle,
	'patch'
>
export type TUpdateArticleRequestContent = TApiRequestContent<
	ExternalClientPathsMap['internal'],
	typeof articlePaths.updateArticle,
	'patch'
>

export type TGetArticleByIdResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof articlePaths.getArticleBySid,
	'get'
>

export type TRefFiles = TGetArticleByIdResponseContent['refFiles']
export type TRefFile = {
	sid: string
	name: string
	size: number
	mime: string
}

export type TTag = TGetArticleByIdResponseContent['tags'][0]

export type TGetArticleWithAssociatedTagsResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof articlePaths.getArticleWithAssociatedTags,
	'get'
>

export type TGetLocalizedArticlesResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof articlePaths.getLocalizedArticles,
	'get'
>
export type TLocalizedArticles = TGetLocalizedArticlesResponseContent['rows']
export type TLocalizedArticle = TLocalizedArticles[0]
export type TGetLocalizedArticlesRequestParameters = TApiRequestParameters<
	ExternalClientPathsMap['internal'],
	typeof articlePaths.getLocalizedArticles,
	'get'
>
export type TGetLocalizedArticlesQuery = NonNullable<TGetLocalizedArticlesRequestParameters>['query']

export type TGetArticleSupportedLanguagesResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof articlePaths.getArticleSupportedLanguages,
	'get'
>
