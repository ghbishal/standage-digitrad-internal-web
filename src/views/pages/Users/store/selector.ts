import { commonHelper } from '@/utilities'
import { TableSortStatus } from '@standage-jp/digitrad-ui'
import { selector } from 'recoil'
import UserState from './atom'
import { networkManagerInstance } from '@/configs/networkManager'

const adminInstance = networkManagerInstance.getSDKClientInstance('admin')

const getRolesQuery = selector({
	key: 'getUserRolesQuerySelector',
	get: async () => {
		const { data } = await adminInstance.GET('/v1/definitions/user-roles', {})
		const services =
			data
				?.map(role => {
					const { service } = role.companyRole || {}
					return service
				})
				.flatMap(item => item ?? []) || []
		return commonHelper.uniqByKeepLast(services, service => service.id || 0)
	}
})

const getUsersTableSortStatus = selector({
	key: 'getUsersTableSortStatus',
	get: async ({ get }) => {
		const usersTableQuery = get(UserState.usersTableQuery)
		const { sortBy: field, asc } = usersTableQuery
		return {
			field,
			sortStatus: asc ? 1 : 2
		} as TableSortStatus
	}
})

const UserAction = {
	getRolesQuery,
	getUsersTableSortStatus
}
export default UserAction
