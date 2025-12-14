import { TGetMeResponseContent } from '@/models'
import {
	ACL,
	PortalUserGroupsEnum,
	PortalUserRoleTypesEnum,
	PortalUserRolesEnum,
	TPermissions,
	TTypePermission,
	ticketTypesLimit
} from './aclConfig'
import { queryClient } from '@/main'

export const getRolesFromGroup = (group: string): string[] => {
	return ACL.groups[group] || []
}

export const checkPermission = (role: string, page: string, action: TPermissions): boolean => {
	const permissions = ACL.roles[role]?.[page] || []
	return permissions.includes(action)
}

export const checkGroupPermission = (page: string, action: TPermissions): boolean => {
	const user = queryClient.getQueryData<TGetMeResponseContent>(['me'])

	const roleGroupMap: Record<string, PortalUserGroupsEnum> = {
		[`${PortalUserRolesEnum.ADMIN}_${PortalUserRoleTypesEnum.ADMIN}`]: PortalUserGroupsEnum.ADMIN,
		[`${PortalUserRolesEnum.FE_TECH_SUPPORT}_${PortalUserRoleTypesEnum.FE_TECH_SUPPORT}`]:
			PortalUserGroupsEnum.FE_TECH_SUPPORT,
		[`${PortalUserRolesEnum.INFRA_ADMIN}_${PortalUserRoleTypesEnum.INFRA_ADMIN}`]: PortalUserGroupsEnum.INFRA_ADMIN,
		[`${PortalUserRolesEnum.CS_ADMIN}_${PortalUserRoleTypesEnum.CS_ADMIN}`]: PortalUserGroupsEnum.CS_ADMIN
	}

	const currentRoles = user?.roles?.map(item => roleGroupMap[`${item.id}_${item.type}`])?.filter(group => !!group) || []

	if (!currentRoles?.length) {
		return false
	}

	for (const index in currentRoles) {
		const roles = getRolesFromGroup(currentRoles[index])
		if (roles.some(role => checkPermission(role, page, action))) {
			return true
		}
	}

	return false
}

/**
 * Type permission
 * @param {TTypePermission} type type permission
 * @returns {boolean}
 */
export const checkTypePermission = (type: TTypePermission): boolean => {
	const user = queryClient.getQueryData<TGetMeResponseContent>(['me'])
	if (type === PortalUserRoleTypesEnum.ADMIN) {
		return !!user?.roles?.find(item => item.id === PortalUserRolesEnum.ADMIN && item.type == type)
	}

	return !!user?.roles?.find(item => item.type == type)
}

/**
 * Get ticket types limit
 * @param {TTypePermission} type type permission
 * @returns {number[]}
 */
export const getTicketTypesByTypePermission = (type: TTypePermission): number[] | null => {
	if (!checkTypePermission(PortalUserRoleTypesEnum.ADMIN) && checkTypePermission(type)) {
		return ticketTypesLimit[type] ?? []
	}

	return null
}
