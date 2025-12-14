import { BodyRow, DefaultComp, HeaderItem } from '@standage-jp/digitrad-ui'
import { IClientCompany } from './useGetCompaniesTransform'
import { useRecoilValue, useSetRecoilState } from 'recoil'
import { CompanyState, CompanyAction } from '../store'
import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { OverFlowTextEllipsisWithTooltip } from '@/views/common/components/OverFlowTextEllipsisWithTooltip'
import { DEFAULT_EMPTY_STRING } from '@/utilities'
import { TCompanyListSortBy } from '@/models'
import { DisplayNameInTable } from '@/views/common/components/DisplayNameInTable'

export const useCompaniesTable = (tableData: IClientCompany[] = []) => {
	const { t } = useTranslation()
	const setCompaniesTableQuery = useSetRecoilState(CompanyState.companiesTableQuery)
	const tableSortStatus = useRecoilValue(CompanyAction.getCompaniesTableSortStatus)
	const dataComps: { [x: string]: DefaultComp } = {
		TEXT_TOOLTIP_OVERFLOW: OverFlowTextEllipsisWithTooltip as DefaultComp,
		COMPANY_NAME: DisplayNameInTable as DefaultComp
	}

	const generateData = (data: IClientCompany[]) => {
		return data.map(({ sid, companyName, companyNameNative, shortName, updatedAt, isDisabled }) => {
			const rowList: BodyRow = [
				{
					cellId: '1',
					componentType: 'COMPANY_NAME',
					propsData: {
						text: companyName,
						isDisabled: isDisabled
					},
					filters: [
						{
							key: 'namePartial',
							value: companyName
						}
					]
				},
				{
					cellId: '2',
					componentType: 'TEXT_TOOLTIP_OVERFLOW',
					propsData: {
						text: companyNameNative
					},
					filters: [
						{
							key: 'namePartial',
							value: companyNameNative !== DEFAULT_EMPTY_STRING ? companyNameNative : ''
						}
					]
				},
				{
					cellId: '3',
					componentType: 'TEXT_TOOLTIP_OVERFLOW',
					propsData: {
						text: shortName
					},
					filters: [
						{
							key: 'namePartial',
							value: shortName !== DEFAULT_EMPTY_STRING ? shortName : ''
						}
					]
				},
				{
					cellId: '4',
					text: updatedAt,
					isMaxContent: true
				}
			]

			return {
				id: sid,
				rowList
			}
		})
	}

	const headers: Partial<HeaderItem>[] = useMemo(
		() => [
			{
				field: 'companyName',
				position: 'start',
				title: t('companies.list.table.name'),
				widthRange: ['25%', '25%'],
				hasSort: true,
				config: {
					isHoverTitle: true
				}
			},
			{
				field: 'companyNameNative',
				position: 'start',
				title: t('companies.list.table.native_name'),
				widthRange: ['25%', '25%'],
				hasSort: true,
				config: {
					isHoverTitle: true
				}
			},
			{
				field: 'companyShortName',
				position: 'start',
				title: t('companies.list.table.short_name'),
				widthRange: ['25%', '25%']
			},
			{
				field: 'updatedAt',
				hasSort: true,
				position: 'start',
				title: t('companies.list.table.updated_at'),
				config: {
					isHoverTitle: true
				}
			}
		],
		[t]
	)
	const data = useMemo(() => generateData(tableData), [tableData])

	const onUpdateSort = useCallback(
		(value: { field: string; sortStatus: number }) => {
			const { field: sortBy, sortStatus } = value
			setCompaniesTableQuery(currQuery => {
				const newQuery = structuredClone(currQuery)
				newQuery.sortBy = sortBy as TCompanyListSortBy
				newQuery.asc = sortStatus === 1
				return newQuery
			})
		},
		[setCompaniesTableQuery]
	)

	return {
		data,
		dataComps,
		headers,
		tableSortStatus,
		onUpdateSort
	}
}
