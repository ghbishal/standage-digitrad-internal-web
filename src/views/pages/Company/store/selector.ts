import { TableSortStatus } from '@standage-jp/digitrad-ui'
import { selector } from 'recoil'
import CompanyState from './atom'
import { commonHelper } from '@/utilities'
import { networkManagerInstance } from '@/configs/networkManager'

const adminInstance = networkManagerInstance.getSDKClientInstance('admin')

const getRolesQuery = selector({
	key: 'getRolesQuerySelector',
	get: async () => {
		const { data } = await adminInstance.GET('/v1/definitions/company-roles', {})
		const services =
			data?.map(role => {
				const { service } = role
				return service
			}) || []
		return commonHelper.uniqByKeepLast(services, service => service?.id || 0)
	}
})

const getCompaniesTableSortStatus = selector({
	key: 'getCompaniesTableSortStatus',
	get: async ({ get }) => {
		const usersTableQuery = get(CompanyState.companiesTableQuery)
		const { sortBy: field, asc } = usersTableQuery
		return {
			field,
			sortStatus: asc ? 1 : 2
		} as TableSortStatus
	}
})

const CompanyAction = {
	getRolesQuery,
	getCompaniesTableSortStatus
}
export default CompanyAction
