import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useGetUserRoles, useSearchCompanies } from '@/api'
import {
	CompanyDisplayData,
	RoleDisplayData,
	CompanyFilter,
	UserRoleFilter
} from '@/views/common/components/TableFilterItems'
import { useRecoilValue } from 'recoil'
import { UserState } from '../store'
import DateRangeFilter, { DateRangeDisplayData } from '@/views/common/components/DateRangeFilter'
import { TGetUserRolesResponseContent } from '@/models'
import StatusFilter, { IStatusFilterItem, StatusFilterDisplay } from '@/views/common/components/StatusFilter'
import { isHideRoleCode } from '@/utilities/helpers/role'
import { FilterMenuFilterComps, FilterMenuOption } from '@standage-jp/digitrad-ui/Control/FilterMenu'

const transformUserRoles = (roles: TGetUserRolesResponseContent, t: (key: string) => string) => {
	const servicesHashTree = roles.reduce<any>((output, role) => {
		const { type, id } = role
		const { type: companyType } = role.companyRole ?? {}
		const { shortName } = role.companyRole?.service ?? {}

		const code = `${shortName}_${companyType}_${type}`
		if (isHideRoleCode(code)) return output

		const serviceTitle = t(`role.service.${shortName === 'auth' ? 'admin' : shortName}.name`)
		const companyRoleTitle = t(`role.service.${shortName}.${companyType}.name`)
		const userRoleTitle = t(`role.service.${shortName}.${companyType}.${type}.name`)

		if (!serviceTitle || !companyRoleTitle || !id) return output
		output[serviceTitle] = { ...output[serviceTitle] }
		output[serviceTitle][companyRoleTitle] = { ...output[serviceTitle][companyRoleTitle] }
		output[serviceTitle][companyRoleTitle][id] = userRoleTitle
		return output
	}, {})

	return Object.keys(servicesHashTree).map(service => {
		const companiesHashTree = servicesHashTree[service]
		const companies = Object.keys(companiesHashTree).map(company => {
			const rolesHashTree = companiesHashTree[company]
			const roles = Object.keys(rolesHashTree).map(id => ({
				id,
				title: rolesHashTree[id]
			}))
			return {
				name: company,
				roles
			}
		})

		return {
			service,
			companies
		}
	})
}

export type UserFilterMenu = {
	orgUnitSid: {
		value: string
		data: { label: string; value: string; photo?: string }[]
	}
	roleId: {
		value: string
		data: {
			service: string
			companies: {
				name: string
				roles: {
					id: string
					title: string
				}[]
			}[]
		}[]
	}
	joinCompanyDate: {
		value: string
		data: []
	}
	status: {
		value: string
		data: IStatusFilterItem[]
	}
}

export const useGetFilterControlOptions = () => {
	const { t } = useTranslation()
	const namePartial = useRecoilValue(UserState.usersTableCompanyFilterSearch)
	const { data: userRoles = [] } = useGetUserRoles()
	const { data: companies } = useSearchCompanies(
		{ limit: 10, sortBy: 'updatedAt', asc: false, namePartial },
		{ enabled: namePartial === '' || namePartial.length >= 2 }
	)

	const searchCompanyData = useMemo(() => {
		return (
			companies?.rows.map(({ sid: id, companyName: name }) => ({
				value: id,
				label: name
			})) || []
		)
	}, [companies?.rows])

	const userRolesData = useMemo(() => transformUserRoles(userRoles, t), [userRoles, t])
	const STATUS_FILTER_ITEMS: IStatusFilterItem[] = useMemo(
		() => [
			{
				type: t('status.filter.exclude.name'),
				statuses: [
					{
						id: 'excludeDisabled',
						title: t('status.filter.exclude.label_disabled')
					}
				]
			}
		],
		[t]
	)

	const options: FilterMenuOption<UserFilterMenu>[] = useMemo(
		() => [
			{
				title: t('companies.common.title'),
				label: 'orgUnitSid',
				heading: t('companies.filter.heading'),
				isShowExclude: false,
				data: searchCompanyData,
				displayDataRender: ({ data, selectedValues }) => {
					return (
						<CompanyDisplayData
							displayData={data.filter(item => 'value' in item && selectedValues.includes(item.value)) as any}
						/>
					)
				}
			},
			{
				title: t('role.common.title'),
				label: 'roleId',
				heading: t('role.common.role_filter'),
				isShowExclude: false,
				data: userRolesData,
				displayDataRender: ({ data, selectedValues }) => {
					const roles = data.flatMap(item => {
						if ('service' in item === false) return []
						return item.companies.flatMap(({ roles = [] }) => roles)
					})
					return <RoleDisplayData displayData={roles.filter(item => selectedValues.includes(item.id))} />
				}
			},
			{
				title: t('join.filter.title'),
				label: 'joinCompanyDate',
				heading: t('join.filter.heading'),
				isShowExclude: false,
				data: [],
				displayDataRender: ({ selectedValues }) => {
					if (!selectedValues.length) return null
					return <DateRangeDisplayData displayData={selectedValues} />
				}
			},
			{
				title: t('status.filter.title'),
				label: 'status',
				heading: t('status.filter.heading'),
				isShowExclude: false,
				data: STATUS_FILTER_ITEMS,
				displayDataRender: ({ data, selectedValues }) => {
					const statuses = data.flatMap(item => ('statuses' in item ? item.statuses : []))
					const displayData = statuses.filter(item => selectedValues.includes(item.id))
					return <StatusFilterDisplay displayData={displayData} />
				}
			}
		],
		[STATUS_FILTER_ITEMS, searchCompanyData, t, userRolesData]
	)

	const comps: FilterMenuFilterComps<UserFilterMenu> = useMemo(() => {
		return {
			orgUnitSid: CompanyFilter,
			roleId: UserRoleFilter,
			joinCompanyDate: DateRangeFilter,
			status: StatusFilter
		}
	}, [])

	return {
		options,
		comps
	}
}
