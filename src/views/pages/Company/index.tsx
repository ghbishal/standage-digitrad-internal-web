import { useGetCompanies } from '@/api'
import { usePermalinkSearch } from '@/views/common/hooks/usePermalinkSearch'
import TableWrapper from '@standage-jp/digitrad-ui/Molecules/TableWrapper'
import TableHeader from '@standage-jp/digitrad-ui/Molecules/TableHeader'
import TableBody from '@standage-jp/digitrad-ui/Molecules/TableBody'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { HelpCircle } from 'react-feather'
import { useNavigate } from 'react-router-dom'
import { useRecoilState } from 'recoil'
import { HeaderCompanyModal } from './components'
import { useCompaniesTable } from './hooks/useCompaniesTable'
import { useGetCompaniesTransform } from './hooks/useGetCompaniesTransform'
import { CompanyState } from './store'
import { BodyFilterItem, BodyFilterOptions } from '@standage-jp/digitrad-ui'
import { PATH } from '@/router/path'

const DEFAULT_PAGE_LIMIT = 25

const CompaniesPage: FC = () => {
	const navigate = useNavigate()
	const { t } = useTranslation()
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const [companyDetail, setCompanyDetail] = useRecoilState(CompanyState.companyDetail)
	const [companiesTableQuery, setCompaniesTableQuery] = useRecoilState(CompanyState.companiesTableQuery)
	const { isChecking } = usePermalinkSearch(companiesTableQuery, setCompaniesTableQuery)
	const {
		isLoading,
		isFetching,
		data: getCompaniesData,
		fetchNextPage,
		hasNextPage
	} = useGetCompanies(
		{
			limit: DEFAULT_PAGE_LIMIT,
			includeCountryInfo: true,
			includeSizeInfo: true,
			includeIndustryInfo: true,
			includeRoles: true,
			...companiesTableQuery,
			includeDisabled: companiesTableQuery.includeDisabled ?? true
		},
		{ enabled: !isChecking }
	)
	const { companies, companiesOrigin } = useGetCompaniesTransform(getCompaniesData) ?? {}
	const { data, dataComps, headers, tableSortStatus, onUpdateSort } = useCompaniesTable(companies)

	const onClickRow = (index: number | string) => {
		const company = companiesOrigin?.find(company => company.sid === data[Number(index)].id)

		if (company) {
			setCompanyDetail(company)
			navigate(`${PATH.COMPANY}/${data[Number(index)].id}/edit`)
		}
	}

	const onClickFilter = (type: BodyFilterOptions, item: BodyFilterItem) => {
		setCompaniesTableQuery(query => {
			const newQuery = structuredClone(query)
			if (type === 'replace') {
				newQuery.namePartial = ''
				newQuery.roleId = []
			}

			if (item.key == 'namePartial') {
				newQuery[item.key] = item.value as string
			}

			return newQuery
		})
	}

	return (
		<div className='tw-flex tw-h-full tw-w-full tw-flex-col tw-items-stretch tw-overflow-hidden tw-rounded-md tw-bg-negative-strong tw-shadow-card'>
			<HeaderCompanyModal />
			<TableWrapper sidebarWidth={256} horizontalPaddingTotalWidth={48}>
				<TableHeader headers={headers} tableSortStatus={tableSortStatus} onEmitSortStatus={onUpdateSort} />
				<TableBody
					isLoading={isLoading}
					data={data}
					dataComps={dataComps}
					headers={headers}
					onClickRow={onClickRow}
					onClickFilter={onClickFilter}
					isHighlighHoverRow
					onEmitInfiniteFetchMore={hasNextPage ? fetchNextPage : undefined}
					isInfiniteFetching={isFetching}
				>
					{!isLoading && !data.length && (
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
		</div>
	)
}
export default CompaniesPage
