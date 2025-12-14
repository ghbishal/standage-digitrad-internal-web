import { TGetUserRoles } from '@/models/adminDef'
import { ROLE_CODE_APPROVE_STATUS_MAP } from '../constants/role'

/**
 * Groups roles by service short name for any role type with a `service` property.
 * @template T - The type of the role object.
 * @param roles - The array of roles to group.
 * @returns An object with roles grouped by service short name.
 */
export const groupRolesByServiceShortName = <T extends { service?: { shortName?: string } }>(
	roles?: T[] | null
): Record<string, T[]> => {
	if (!roles) return {}
	return roles.reduce((groups: Record<string, T[]>, role: T) => {
		if (!role) return groups
		const key = role.service?.shortName || 'Unknown'
		if (!groups[key]) {
			groups[key] = []
		}
		groups[key].push(role)
		return groups
	}, {})
}

/**
 * Groups roles by service short name
 * @param roles - The array of roles to group
 * @returns An object with roles grouped by service short name
 */
export const groupUserRolesByServiceShortName = (roles: TGetUserRoles | null) => {
	return roles?.reduce(
		(groups, role) => {
			const key = role.companyRole?.service?.shortName || 'Unknown'
			if (!groups[key]) {
				groups[key] = []
			}

			groups[key].push(role)

			return groups
		},
		{} as Record<string, TGetUserRoles>
	)
}

export const isHideRoleCode = (roleCode: string) => {
	const hideRoleCodes = [
		'auth_admin',
		'fwd_admin',
		'auth_admin_admin',
		'auth_admin_standard',
		'fwd_admin_standard',
		'fwd_standard_admin'
	]
	return hideRoleCodes.includes(roleCode)
}

export const getColorClassByRoleCode = (roleCode: string) => {
	const normalTextColorClass = 'tw-text-positive-normal'

	const approvedColorClass: Record<string, string> = {
		dept_head: 'tw-text-danger-strong2',
		be_careful: 'tw-text-warning-strong2',
		no_approval: 'tw-text-positive-normal'
	}

	const approvedRole = ROLE_CODE_APPROVE_STATUS_MAP[roleCode]

	if (approvedRole) {
		return approvedColorClass[approvedRole] || normalTextColorClass
	}

	return normalTextColorClass
}
