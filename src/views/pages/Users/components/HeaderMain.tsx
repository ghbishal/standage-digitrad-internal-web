import { FC, useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useRecoilState } from 'recoil'
import { Button } from '@standage-jp/digitrad-ui/Control/Buttons/Button'
import { InputSearch } from '@standage-jp/digitrad-ui/Form/Inputs/InputSearch'
import { DropdownOption } from '@standage-jp/digitrad-ui'
import { UserState } from '../store'
import { useGetFilterControlOptions, UserFilterMenu } from '../hooks/useGetFilterControlOptions'
import { useNavigate } from 'react-router-dom'
import { PATH } from '@/router/path'
import { Plus } from 'react-feather'
import dayjs from 'dayjs'
import { ExportCsv } from '@/views/common/components/ExportCsv'
import { FilterCriteria, FilterMenu, FilterMenuData } from '@standage-jp/digitrad-ui/Control/FilterMenu'

const HeaderMain: FC = () => {
	const { t } = useTranslation()
	const navigate = useNavigate()
	const [usersTableQuery, setUsersTableQuery] = useRecoilState(UserState.usersTableQuery)
	const value = useMemo(() => {
		const { orgUnitSid, roleId, joinCompanyStartTs, joinCompanyEndTs, includeDisabled } = usersTableQuery
		const newValue: FilterCriteria<UserFilterMenu, keyof UserFilterMenu>[] = []

		if (orgUnitSid) {
			newValue.push({
				key: 'orgUnitSid',
				value: [orgUnitSid]
			})
		}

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

		if (joinCompanyStartTs || joinCompanyEndTs) {
			newValue.push({
				key: 'joinCompanyDate',
				value: [
					`${joinCompanyStartTs !== undefined ? dayjs(joinCompanyStartTs).toDate() : ''}|${
						joinCompanyEndTs !== undefined ? dayjs(joinCompanyEndTs).toDate() : ''
					}`
				]
			})
		}

		if (includeDisabled === false || includeDisabled?.toString() === 'false') {
			newValue.push({
				key: 'status',
				value: ['excludeDisabled']
			})
		}
		return newValue
	}, [usersTableQuery])
	const { options, comps } = useGetFilterControlOptions()

	const onEmitNameSearch = useCallback(
		({ search }: { search: string; filter?: DropdownOption }) => {
			setUsersTableQuery(query => {
				const newQuery = structuredClone(query)
				newQuery.namePartial = search
				return newQuery
			})
		},
		[setUsersTableQuery]
	)

	const onEmitEmailSearch = useCallback(
		({ search }: { search: string; filter?: DropdownOption }) => {
			setUsersTableQuery(query => {
				const newQuery = structuredClone(query)
				newQuery.emailPartial = search
				return newQuery
			})
		},
		[setUsersTableQuery]
	)

	const onEmit = useCallback(
		(data: FilterMenuData<UserFilterMenu>['data']) => {
			const newFilterSet = new Map(data.map(item => [item.key, item.value]))
			setUsersTableQuery(currUsersTableQuery => {
				const newQuery = structuredClone(currUsersTableQuery)
				if (newFilterSet.has('roleId')) {
					const roleIds = newFilterSet.get('roleId') || []
					newQuery.roleId = roleIds.map(id => Number(id))
				} else {
					newQuery.roleId = []
				}

				if (newFilterSet.has('orgUnitSid')) {
					const orgUnitSids = newFilterSet.get('orgUnitSid') || []
					newQuery.orgUnitSid = orgUnitSids[0] || ''
				} else {
					newQuery.orgUnitSid = ''
				}

				if (newFilterSet.has('joinCompanyDate')) {
					const dateRange = newFilterSet.get('joinCompanyDate') || []
					const [fromDate, toDate] = (dateRange?.[0] ?? '').split('|')
					newQuery.joinCompanyStartTs = fromDate ? dayjs(fromDate).startOf('d').toISOString() : undefined
					newQuery.joinCompanyEndTs = toDate ? dayjs(toDate).endOf('d').toISOString() : undefined
				} else {
					newQuery.joinCompanyStartTs = undefined
					newQuery.joinCompanyEndTs = undefined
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
		[setUsersTableQuery]
	)

	const exportFilter = useMemo(() => {
		if (!usersTableQuery) return undefined

		const { roleId: roleIds, ...otherProperties } = usersTableQuery

		return {
			...otherProperties,
			...(roleIds?.length ? { roleIds } : {})
		}
	}, [usersTableQuery])

	return (
		<div className='tw-flex tw-justify-between'>
			<div className='tw-flex tw-items-center tw-gap-2'>
				<FilterMenu<UserFilterMenu>
					data={value}
					options={options}
					filterComps={comps}
					content={{
						style: { width: '22.5rem' }
					}}
					onFilterChange={filter => onEmit(filter.data)}
				/>
				<div className='tw-w-44'>
					<InputSearch
						value={usersTableQuery.namePartial ?? ''}
						placeholder={t('users.filter.name')}
						onEmitSearch={onEmitNameSearch}
						debounce={1000}
					/>
				</div>
				<div className='tw-w-44'>
					<InputSearch
						value={usersTableQuery.emailPartial ?? ''}
						placeholder={t('users.filter.email')}
						onEmitSearch={onEmitEmailSearch}
						debounce={1000}
					/>
				</div>
			</div>
			<div className='tw-flex tw-gap-2'>
				<ExportCsv topic='auth/users/_downloads' filters={exportFilter} />
				<Button className='tw-flex tw-gap-1' onClick={() => navigate(PATH.ADD_USER)}>
					<Plus size={16} /> <span>{t('users.add.btn_add')}</span>
				</Button>
			</div>
		</div>
	)
}
export default HeaderMain
