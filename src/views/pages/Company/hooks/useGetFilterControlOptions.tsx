import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useGetCompanyRoles } from '@/api'
import { CompanyRoleFilter, RoleDisplayData } from '@/views/common/components/TableFilterItems'
import { TGetCompanyRolesResponseContent } from '@/models'
import StatusFilter, { IStatusFilterItem, StatusFilterDisplay } from '@/views/common/components/StatusFilter'
import { isHideRoleCode } from '@/utilities/helpers/role'
import { FilterMenuFilterComps, FilterMenuOption } from '@standage-jp/digitrad-ui/Control/FilterMenu'

const transformCompanyRoles = (roles: TGetCompanyRolesResponseContent, t: (key: string) => string) => {
	const servicesHashTree = roles.reduce<any>((output, role) => {
		const { id, type } = role
		const { shortName } = role.service ?? {}

		const code = `${shortName}_${type}`
		if (isHideRoleCode(code)) return output

		const serviceTitle = t(`role.service.${shortName === 'auth' ? 'admin' : shortName}.name`)
		const companyRoleTitle = t(`role.service.${shortName}.${type}.name`)

		if (!serviceTitle || !id) return output
		output[serviceTitle] = { ...output[serviceTitle] }
		output[serviceTitle][id] = companyRoleTitle
		return output
	}, {})

	return Object.keys(servicesHashTree).map(service => {
		const companiesHashTree = servicesHashTree[service]
		const companies = Object.keys(companiesHashTree).map(id => {
			return {
				id,
				title: companiesHashTree[id]
			}
		})

		return {
			service,
			companies
		}
	})
}

export type CompanyFilterMenu = {
	roleId: {
		value: string
		data: {
			service: string
			companies: {
				id: string
				title: string
			}[]
		}[]
	}
	status: {
		value: string
		data: IStatusFilterItem[]
	}
}

export const useGetFilterControlOptions = () => {
	const { t } = useTranslation()
	const { data: companyRoles = [] } = useGetCompanyRoles()

	const companyRolesData = useMemo(() => transformCompanyRoles(companyRoles, t), [companyRoles, t])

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

	const options: FilterMenuOption<CompanyFilterMenu>[] = useMemo(
		() => [
			{
				title: t('role.common.title'),
				label: 'roleId',
				heading: t('role.common.role_filter'),
				data: companyRolesData,
				displayDataRender: ({ data, selectedValues }) => {
					const roles = data.flatMap(item => {
						if ('service' in item === false) return []
						return item.companies
					})
					return <RoleDisplayData displayData={roles.filter(item => selectedValues.includes(item.id))} />
				},
				isShowExclude: false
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
		[STATUS_FILTER_ITEMS, companyRolesData, t]
	)

	const comps: FilterMenuFilterComps<CompanyFilterMenu> = useMemo(() => {
		return {
			roleId: CompanyRoleFilter,
			status: StatusFilter
		}
	}, [])

	return {
		options,
		comps
	}
}
