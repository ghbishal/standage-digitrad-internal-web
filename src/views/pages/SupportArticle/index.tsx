import { FC } from 'react'
import { HelpCircle, Loader, RefreshCw } from 'react-feather'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import TableWrapper from '@standage-jp/digitrad-ui/Molecules/TableWrapper'
import TableHeader from '@standage-jp/digitrad-ui/Molecules/TableHeader'
import TableBody from '@standage-jp/digitrad-ui/Molecules/TableBody'
import Header from './components/Header'
import { Button } from '@standage-jp/digitrad-ui/Control/Buttons/Button'

import { useLocalizedArticleTable } from './hooks'

import { useLocalizedGetArticles } from '@/api'
import { PATH } from '@/router/path'

const SupportArticlesPage: FC = () => {
	const { t } = useTranslation()
	const navigate = useNavigate()

	const {
		isLoading,
		isFetching,
		data: getLocalizedArticlesData,
		fetchNextPage,
		hasNextPage
	} = useLocalizedGetArticles({})

	const { data: tableData, dataComps, headers, articlesOrigin } = useLocalizedArticleTable(getLocalizedArticlesData)

	const onClickRow = (index: number | string) => {
		const data = articlesOrigin[Number(index)]
		if (data) {
			navigate({ pathname: `${PATH.ARTICLE}/${data.article.sid}/edit/${data.langId}` })
		}
	}

	return (
		<div className='tw-flex tw-h-full tw-w-full tw-flex-col tw-items-stretch tw-overflow-hidden tw-rounded-md tw-bg-negative-strong tw-shadow-card'>
			<Header />
			<TableWrapper sidebarWidth={256} horizontalPaddingTotalWidth={48}>
				<TableHeader headers={headers} />
				<TableBody
					isLoading={isLoading}
					data={tableData}
					dataComps={dataComps}
					headers={headers}
					isHighlighHoverRow
					isInfiniteFetching={isFetching}
					onClickRow={onClickRow}
				>
					{!isLoading && !tableData.length && (
						<tr>
							<td colSpan={headers.length + 2}>
								<div className='tw-flex tw-h-[260px] tw-flex-col tw-items-center tw-justify-center tw-gap-[10px] tw-text-center'>
									<HelpCircle size={48} color={'#0d17264d'} />
									<span>{t('common.search.no_result')}</span>
									<small>{t('common.search.try_adjusting')}</small>
								</div>
							</td>
						</tr>
					)}
				</TableBody>
			</TableWrapper>
			{!isLoading && hasNextPage && (
				<div className='tw-my-4 tw-flex tw-justify-center'>
					<Button
						color='secondary'
						outline
						size='md'
						isLoading={isFetching}
						loadingText={t('common.loading_more')}
						className='tw-flex tw-items-center'
						spinner={<Loader size={14} className={`tw-animate-spin`} />}
						onClick={fetchNextPage}
					>
						<RefreshCw size={14} className='tw-mr-2' />
						{t('common.load_more')}
					</Button>
				</div>
			)}
		</div>
	)
}
export default SupportArticlesPage
