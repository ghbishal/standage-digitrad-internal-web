import { queryClient } from '@/main'
import {
	TCreateArticleResponseContent,
	TCreateArticleRequestContent,
	TCreateArticleInLanguageResponseContent,
	TUpdateArticleResponseContent,
	TUpdateArticleRequestContent,
	TGetArticleByIdResponseContent,
	TGetArticleSupportedLanguagesResponseContent,
	TGetLocalizedArticlesResponseContent,
	TGetArticleWithAssociatedTagsResponseContent,
	TCreateArticleInLanguageRequestContent,
	TGetLocalizedArticlesQuery
} from '@/models'
import queryRetry from '@/configs/queryRetry'
import Restful from '@/configs/restful'
import {
	InfiniteData,
	useInfiniteQuery,
	UseInfiniteQueryOptions,
	useMutation,
	useQuery,
	UseQueryOptions
} from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { ExternalClientPathsMap } from '@/configs/networkManager'

const { REACT_APP_INTERNAL_BACKEND_URL } = import.meta.env

export const articlePaths = Object.freeze({
	createArticle: '/v1/articles/langs/{langId}',
	createArticleInLanguage: '/v1/articles/{articleSid}/langs/{langId}',
	updateArticle: '/v1/articles/{articleSid}/langs/{langId}',
	getArticleBySid: '/v1/articles/{articleSid}/langs/{langId}',
	getArticleWithAssociatedTags: '/v1/articles/{articleSid}',
	getLocalizedArticles: '/v1/localized-articles',
	getArticleSupportedLanguages: '/v1/articles/{articleSid}/supported-langs'
}) satisfies Record<string, keyof ExternalClientPathsMap['internal']>

class Article extends Restful {
	public createArticle(langId: number, params: TCreateArticleRequestContent) {
		return super.postRequest<TCreateArticleResponseContent>(params, {
			path: articlePaths.createArticle.replace('{langId}', `${langId}`)
		})
	}
	public createArticleInLanguage(articleSid: string, langId: number, params: TCreateArticleInLanguageRequestContent) {
		return super.postRequest<TCreateArticleInLanguageResponseContent>(params, {
			path: articlePaths.createArticleInLanguage
				.replace('{articleSid}', `${articleSid}`)
				.replace('{langId}', `${langId}`)
		})
	}

	public updateArticle(langId: number, articleSid: string, params: TUpdateArticleRequestContent) {
		return super.patchRequest<TUpdateArticleResponseContent>(params, {
			path: articlePaths.updateArticle.replace('{langId}', `${langId}`).replace('{articleSid}', `${articleSid}`)
		})
	}

	public getArticleById(articleSid: string, langId: number) {
		return super.getRequest<TGetArticleByIdResponseContent>(
			{},
			{
				path: articlePaths.getArticleBySid.replace('{langId}', `${langId}`).replace('{articleSid}', `${articleSid}`)
			}
		)
	}

	public getArticleWithAssociatedTags(id: string, langId: number) {
		return super.getRequest<TGetArticleWithAssociatedTagsResponseContent>(
			{ langId },
			{ path: articlePaths.getArticleWithAssociatedTags.replace('{articleSid}', `${id}`) }
		)
	}

	public getLocalizedArticles(params: TGetLocalizedArticlesQuery) {
		return super.getRequest<TGetLocalizedArticlesResponseContent>(params, { path: articlePaths.getLocalizedArticles })
	}

	public getArticleSupportedLanguages(articleSid: string) {
		return super.getRequest<TGetArticleSupportedLanguagesResponseContent>(
			{},
			{ path: articlePaths.getArticleSupportedLanguages.replace('{articleSid}', `${articleSid}`) }
		)
	}
}

export const articleApi = new Article(REACT_APP_INTERNAL_BACKEND_URL)

export const useAddArticle = () =>
	useMutation({
		mutationFn: (request: { langId: number; data: TCreateArticleRequestContent }) =>
			articleApi.createArticle(request.langId, request.data),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ['articles'] })
	})

export const useAddArticleInLanguage = () =>
	useMutation({
		mutationFn: (request: { articleSid: string; langId: number; data: TCreateArticleInLanguageRequestContent }) =>
			articleApi.createArticleInLanguage(request.articleSid, request.langId, request.data),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ['articles'] })
	})

export const useUpdateArticle = () =>
	useMutation({
		mutationFn: (request: { langId: number; articleSid: string; data: TUpdateArticleRequestContent }) =>
			articleApi.updateArticle(request.langId, request.articleSid, request.data),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ['articles'] })
	})

export const useGetArticleById = (request: { langId: number; articleSid: string }, options?: { enabled: boolean }) => {
	return useQuery({
		queryKey: ['articles', request],
		queryFn: () => articleApi.getArticleById(request.articleSid, request.langId),
		retry: queryRetry,
		staleTime: 0,
		...options
	})
}

export const useGetArticleWithAssociatedTags = (
	param: { langId: number },
	request: { id: string },
	options?: { enabled: boolean }
) => {
	return useQuery({
		queryKey: ['articles', request, param],
		queryFn: () => articleApi.getArticleWithAssociatedTags(request.id, param.langId),
		retry: queryRetry,
		staleTime: 0,
		...options
	})
}

export const useLocalizedGetArticles = (
	params: TGetLocalizedArticlesQuery,
	options?: Omit<
		UseInfiniteQueryOptions<
			TGetLocalizedArticlesResponseContent,
			AxiosError,
			InfiniteData<TGetLocalizedArticlesResponseContent>,
			TGetLocalizedArticlesResponseContent,
			unknown[],
			number
		>,
		'queryKey'
	>
) => {
	return useInfiniteQuery({
		queryKey: ['articles', params],
		queryFn: ({ pageParam }) =>
			articleApi.getLocalizedArticles({
				page: pageParam,
				limit: 25,
				...params
			}),
		initialPageParam: 1,
		getNextPageParam: ({ count, limit, page }) => {
			return limit * page < count ? page + 1 : undefined
		},
		retry: queryRetry,
		staleTime: 0,
		...options
	})
}

export const useGetArticleSupportedLanguages = (
	articleSid: string,
	options?: Omit<UseQueryOptions<TGetArticleSupportedLanguagesResponseContent, AxiosError>, 'queryKey'>
) => {
	const { enabled = true } = options || {}
	return useQuery({
		enabled: !!articleSid && enabled,
		queryKey: ['articles', articleSid, 'support-languages'],
		queryFn: () => articleApi.getArticleSupportedLanguages(articleSid),
		retry: queryRetry,
		...options
	})
}
