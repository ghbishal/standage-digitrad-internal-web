import { BodyRow, DefaultComp, HeaderItem, RowData } from '@standage-jp/digitrad-ui'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import ArticleTags from '../components/ArticleTags'
import ArticleLanguage from '../components/ArticleLanguage'
import ArticleActionDropdown from '../components/ArticleActionDropdown'
import { InfiniteData } from '@tanstack/react-query'
import { DEFAULT_EMPTY_STRING } from '@/utilities'
import dayjs from 'dayjs'
import { useGetLanguages } from '@/api'
import StatusBadge from '../AddArticle/components/StatusBadge'
import { TGetLocalizedArticlesResponseContent, TLocalizedArticles } from '@/models'

interface UseArticlesTableResult {
	data: RowData[]
	dataComps: Record<string, DefaultComp>
	headers: HeaderItem[]
	articlesOrigin: TLocalizedArticles
}

export const useLocalizedArticleTable = (
	getArticles?: InfiniteData<TGetLocalizedArticlesResponseContent | undefined>
): UseArticlesTableResult => {
	const { t } = useTranslation()
	const { data: languages } = useGetLanguages()

	const dataComps: Record<string, DefaultComp> = {
		ACTION_DROPDOWN: ArticleActionDropdown as unknown as DefaultComp,
		TAGS: ArticleTags as unknown as DefaultComp,
		LANGUAGE: ArticleLanguage as unknown as DefaultComp,
		STATUS_BADGE: StatusBadge as unknown as DefaultComp
	}

	const { articles, articlesOrigin } = useMemo(() => {
		const infiniteArticles = structuredClone(getArticles)?.pages?.flatMap(page => page?.rows ?? []) ?? []
		return {
			articles: infiniteArticles.map(({ sid, draft, article, title, langId, tags, createdAt }) => ({
				sid,
				article: article,
				title: title ?? DEFAULT_EMPTY_STRING,
				langId,
				tags,
				draft,
				createdAt: createdAt ? dayjs(createdAt).format('YYYY/MM/DD') : DEFAULT_EMPTY_STRING
			})),
			articlesOrigin: infiniteArticles
		}
	}, [getArticles])

	const generateData = (data: typeof articles) => {
		return data.map((item, index) => {
			const { sid, article, title, createdAt, tags, langId, draft } = item
			const rowList: BodyRow = [
				{
					cellId: '1',
					text: article.sid,
					isMaxContent: true
				},
				{
					cellId: '2',
					text: title
				},
				{
					cellId: '3',
					propsData: {
						lang: languages?.find(lang => lang.id === langId)
					},
					componentType: 'LANGUAGE'
				},
				{
					cellId: '4',
					propsData: {
						tags
					},
					componentType: 'TAGS'
				},
				{
					cellId: '5',
					text: createdAt,
					isMaxContent: true
				},
				{
					cellId: '6',
					propsData: {
						isDraft: draft
					},
					componentType: 'STATUS_BADGE'
				},
				{
					cellId: '7',
					propsData: {
						articleData: articlesOrigin[index]
					},
					componentType: 'ACTION_DROPDOWN',
					isMaxContent: true
				}
			]
			return {
				id: sid,
				rowList
			}
		})
	}

	const headers: HeaderItem[] = [
		{
			field: 'sid',
			position: 'start',
			title: t('article.list.article_id'),
			widthRange: [70, 70],
			// hasSort: true,
			config: {
				isHoverTitle: true
			}
		},
		{
			field: 'title',
			position: 'start',
			title: t('article.list.article_title'),
			widthRange: [149, '25%']
		},
		{
			field: 'lang',
			position: 'start',
			title: t('article.list.lang')
		},
		{
			field: 'tags',
			position: 'start',
			title: t('article.list.tags'),
			widthRange: [149, 280]
		},
		{
			field: 'createdAt',
			position: 'start',
			title: t('article.list.created_at'),
			// hasSort: true,
			config: {
				isHoverTitle: true
			}
		},
		{
			field: 'draft',
			position: 'start',
			title: t('common.status'),
			widthRange: [90, 90]
		},
		{
			field: 'action',
			position: 'center',
			title: '',
			widthRange: [24, 24]
		}
	]

	return {
		data: articles.length > 0 ? generateData(articles) : [],
		dataComps,
		articlesOrigin,
		headers
	}
}
