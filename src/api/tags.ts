import Restful from '@/configs/restful'
import { queryClient } from '@/main'
import {
	TCreateTagRequestContent,
	TCreateTagResponseContent,
	TGetTagByIdResponseContent,
	TGetTagsQuery,
	TGetTagsResponseContent,
	TUpdateTagRequestContent,
	TUpdateTagResponseContent
} from '@/models'
import { useMutation, useQuery, useInfiniteQuery } from '@tanstack/react-query'
import queryRetry from '@/configs/queryRetry'
import { IPaginationParams } from '.'
import { AxiosError } from 'axios'
import { ExternalClientPathsMap } from '@/configs/networkManager'

const { REACT_APP_INTERNAL_BACKEND_URL } = import.meta.env

export type IGetTagsParams = {
	limit?: number
	page?: number
	namePartial?: string
	tagIds?: number[]
} & IPaginationParams

export type IGetTagsByLangIdParams = {
	limit?: number
	page?: number
	namePartial?: string
	tagIds?: number[]
	relatedTagIds?: number[]
} & IPaginationParams

export const tagPaths = Object.freeze({
	getTags: '/v1/tags',
	getTagById: '/v1/tags/{tagId}',
	createTag: '/v1/tags',
	updateTag: '/v1/tags/{tagId}'
}) satisfies Record<string, keyof ExternalClientPathsMap['internal']>

class Tag extends Restful {
	public getTags(params: TGetTagsQuery) {
		return super.getRequest<TGetTagsResponseContent>(params, { path: tagPaths.getTags })
	}

	public getTagById(tagId: number) {
		return super.getRequest<TGetTagByIdResponseContent>(
			{},
			{ path: tagPaths.getTagById.replace('{tagId}', `${tagId}`) }
		)
	}

	public createTag(request: TCreateTagRequestContent) {
		return super.postRequest<TCreateTagResponseContent>(request, { path: tagPaths.createTag })
	}

	public updateTag(tagId: number, request: TUpdateTagRequestContent) {
		return super.putRequest<TUpdateTagResponseContent>(request, {
			path: tagPaths.updateTag.replace('{tagId}', `${tagId}`)
		})
	}
}

export const tagApi = new Tag(REACT_APP_INTERNAL_BACKEND_URL)

export const useGetTags = (params: TGetTagsQuery, options?: { enabled: boolean }) => {
	return useInfiniteQuery({
		queryKey: ['tags', params],
		queryFn: ({ pageParam }) => tagApi.getTags({ page: pageParam, ...params }),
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

export const useGetTagById = (tagId: number, options?: { enabled: boolean }) =>
	useQuery<TGetTagByIdResponseContent, AxiosError, TGetTagByIdResponseContent>({
		queryKey: ['tags', tagId],
		queryFn: () => tagApi.getTagById(tagId),
		enabled: tagId !== null,
		retry: queryRetry,
		staleTime: Infinity,
		gcTime: Infinity,
		...options
	})

export const useCreateTag = () =>
	useMutation({
		mutationFn: (request: TCreateTagRequestContent) => tagApi.createTag(request),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tags'] })
	})

export const useUpdateTag = () =>
	useMutation({
		mutationFn: ({ tagId, ...request }: { tagId: number } & TUpdateTagRequestContent) =>
			tagApi.updateTag(tagId, request),
		onSuccess: (_, { tagId }) => {
			queryClient.invalidateQueries({ queryKey: ['tags', tagId] })
		}
	})
