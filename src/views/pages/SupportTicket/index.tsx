import { FC, useCallback, useMemo } from 'react'
import { Button } from '@standage-jp/digitrad-ui/Control/Buttons/Button'
import TableWrapper from '@standage-jp/digitrad-ui/Molecules/TableWrapper'
import TableHeader from '@standage-jp/digitrad-ui/Molecules/TableHeader'
import TableBody from '@standage-jp/digitrad-ui/Molecules/TableBody'
import { RefreshCw, Loader, HelpCircle, PlusCircle } from 'react-feather'
import { useTranslation } from 'react-i18next'

import { useGetTicketsTransform, IClientGetTickets } from './hooks/useGetTicketsTransform'
import { useTicketsTable } from './hooks/useTicketsTable'
import { useTicketTableStore } from './store/state'

import { useGetTickets } from '@/api'
import ModalSupportTicketDetail from './SupportTicketDetail'
import { PATH } from '@/router/path'
import { useNavigate } from 'react-router-dom'
import { useSearch } from '@/utilities'
import TicketSearch from './components/TicketSearch'
import { checkGroupPermission } from '@/acl/usePermission'
import { TGetTicketsQuery } from '@/models'
import useHashSplit from './SupportTicketDetail/hooks/useHashSplit'

const SupportTicketPage: FC = () => {
	const { t } = useTranslation()
	const navigate = useNavigate()
	const { encodedTicketId } = useHashSplit()
	const { defaultTableQuery, setDefaultTableQuery } = useTicketTableStore()
	const { query } = useSearch({
		defaultValues: defaultTableQuery
	})

	const formatQueryParams: TGetTicketsQuery = useMemo(() => {
		const { searchText, searchType, ...rest } = query
		return {
			...rest,
			...(searchType === 'encodedTicketId' ? { encodedTicketId: searchText } : { title: searchText })
		}
	}, [query])

	const {
		isLoading,
		isFetching,
		data: getTicketsData,
		fetchNextPage,
		hasNextPage
	} = useGetTickets(formatQueryParams, { enabled: !encodedTicketId })

	const { data, isLoading: isOptionLoading } = useGetTicketsTransform(getTicketsData)
	const { tickets = [] }: IClientGetTickets = data || { tickets: [] }
	const { data: tableData, dataComps, headers, tableSortStatus, onUpdateSort } = useTicketsTable(tickets)

	const onClickRow = useCallback(
		(index: string | number) => {
			const encodedId = tickets[Number(index)]?.encodedTicketId
			if (encodedId) {
				navigate(`${PATH.TICKET}/#modal/${encodedId}`)
				setDefaultTableQuery(query)
			}
		},
		[navigate, query, setDefaultTableQuery, tickets]
	)

	const isDisplayLoading = isLoading || isOptionLoading

	return (
		<div className='tw-flex tw-h-full tw-w-full tw-flex-col tw-items-stretch tw-overflow-hidden tw-rounded-md tw-bg-negative-strong tw-shadow-card'>
			<section className='tw-flex tw-flex-col tw-space-y-2 tw-p-6'>
				<div className='tw-flex tw-justify-between'>
					<div className='tw-flex tw-items-center'>
						<h3 className='tw-text-h3 tw-text-[#B95B00]'>{t('ticket.list.title')}</h3>
					</div>
					<Button
						disabled={!checkGroupPermission('ticket', 'add')}
						className='tw-flex tw-gap-1 tw-px-6 tw-py-1.5'
						onClick={() => navigate(PATH.ADD_TICKET)}
					>
						<span>{t('ticket.list.create')}</span>
						<PlusCircle size={16} />
					</Button>
				</div>
				<TicketSearch />
			</section>
			<TableWrapper sidebarWidth={256} horizontalPaddingTotalWidth={48}>
				<TableHeader headers={headers} tableSortStatus={tableSortStatus} onEmitSortStatus={onUpdateSort} />
				<TableBody
					isLoading={isDisplayLoading}
					data={tableData}
					dataComps={dataComps}
					headers={headers}
					onClickRow={onClickRow}
					isHighlighHoverRow
					isInfiniteFetching={isFetching}
				>
					{!isDisplayLoading && !tableData.length && (
						<tr>
							<td colSpan={headers.length + 2}>
								<div className='tw-flex tw-h-[260px] tw-flex-col tw-items-center tw-justify-center tw-gap-[10px] tw-text-center'>
									<HelpCircle size={48} color={'#0d17264d'} />
									<span>{t('common.search.no_result') || 'No results matching your query'}</span>
									<small>
										{t('common.search.try_adjusting') || 'Try adjusting your search parameters and filtering options'}
									</small>
								</div>
							</td>
						</tr>
					)}
				</TableBody>
			</TableWrapper>
			{!isDisplayLoading && hasNextPage && (
				<div className='tw-my-4 tw-flex tw-justify-center'>
					{isFetching ? (
						<Button
							color='secondary'
							flat
							size='md'
							isLoading
							loadingText={t('common.loading_more')}
							spinner={<Loader size={14} className={`tw-animate-spin`} />}
						></Button>
					) : (
						<Button color='secondary' outline size='md' className='tw-flex tw-items-center' onClick={fetchNextPage}>
							<RefreshCw size={14} className='tw-mr-2' />
							{t('common.load_more')}
						</Button>
					)}
				</div>
			)}

			<ModalSupportTicketDetail />
		</div>
	)
}

export default SupportTicketPage
