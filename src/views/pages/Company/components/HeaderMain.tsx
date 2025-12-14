import { FC, useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useRecoilState } from 'recoil'
import { InputSearch } from '@standage-jp/digitrad-ui/Form/Inputs/InputSearch'
import { Button } from '@standage-jp/digitrad-ui/Control/Buttons/Button'
import { DropdownOption } from '@standage-jp/digitrad-ui'
import { CompanyState } from '../store'
import { CompanyFilterMenu, useGetFilterControlOptions } from '../hooks/useGetFilterControlOptions'
import { Plus } from 'react-feather'
import { PATH } from '@/router/path'
import { useNavigate } from 'react-router-dom'
import { ExportCsv } from '@/views/common/components/ExportCsv'
import { FilterCriteria, FilterMenu, FilterMenuData } from '@standage-jp/digitrad-ui/Control/FilterMenu'

const HeaderMain: FC = () => {
	const { t } = useTranslation()
	const navigate = useNavigate()
	const [companiesTableQuery, setCompaniesTableQuery] = useRecoilState(CompanyState.companiesTableQuery)
	const { comps, options } = useGetFilterControlOptions()
	const value = useMemo(() => {
		const newValue: FilterCriteria<CompanyFilterMenu, keyof CompanyFilterMenu>[] = []
		const { roleId, includeDisabled } = companiesTableQuery

		if (roleId && Array.isArray(roleId)) {
			if (roleId.length) {
				newValue.push({
					key: 'roleId',
					value: roleId.map(id => id.toString())
				})
			}
		} else if (roleId) {
			newValue.push({
				key: 'roleId',
				value: [roleId]
			})
		}

		if (includeDisabled === false || includeDisabled?.toString() === 'false') {
			newValue.push({
				key: 'status',
				value: ['excludeDisabled']
			})
		}

		return newValue
	}, [companiesTableQuery])

	const onEmitNameSearch = useCallback(
		({ search }: { search: string; filter?: DropdownOption }) => {
			setCompaniesTableQuery(query => {
				const newQuery = structuredClone(query)
				newQuery.namePartial = search
				return newQuery
			})
		},
		[setCompaniesTableQuery]
	)

	const onEmit = useCallback(
		(data: FilterMenuData<CompanyFilterMenu>['data']) => {
			const newFilterSet = new Map(data.map(item => [item.key, item.value]))
			setCompaniesTableQuery(currUsersTableQuery => {
				const newQuery = structuredClone(currUsersTableQuery)
				if (newFilterSet.has('roleId')) {
					const roleIds = newFilterSet.get('roleId') || []
					newQuery.roleId = roleIds.map(id => Number(id))
				} else {
					newQuery.roleId = []
				}

				if (newFilterSet.has('status')) {
					const statuses = newFilterSet.get('status') || []
					newQuery.includeDisabled = statuses.includes('excludeDisabled') ? false : undefined
				} else {
					newQuery.includeDisabled = undefined
				}

				return newQuery
			})
		},
		[setCompaniesTableQuery]
	)

	const exportFilter = useMemo(() => {
		if (!companiesTableQuery) return undefined

		const { roleId: roleIds, ...otherProperties } = companiesTableQuery

		return {
			...otherProperties,
			...(roleIds?.length ? { roleIds } : {})
		}
	}, [companiesTableQuery])

	return (
		<div className='tw-flex tw-justify-between'>
			<div className='tw-flex tw-items-center tw-gap-2'>
				<FilterMenu<CompanyFilterMenu>
					filterComps={comps}
					options={options}
					data={value}
					content={{
						style: { width: '22.5rem' }
					}}
					onFilterChange={filter => onEmit(filter.data)}
				/>
				<div className='tw-w-44'>
					<InputSearch
						value={companiesTableQuery.namePartial ?? ''}
						placeholder={t('companies.filter.name')}
						onEmitSearch={onEmitNameSearch}
						debounce={1000}
					/>
				</div>
			</div>

			<div className='tw-flex tw-gap-2'>
				<ExportCsv topic='auth/companies/_downloads' filters={exportFilter} />
				<Button className='tw-flex tw-gap-1' onClick={() => navigate(PATH.ADD_COMPANY)}>
					<Plus size={16} /> <span>{t('companies.add.btn_add')}</span>
				</Button>
			</div>
		</div>
	)
}
export default HeaderMain
