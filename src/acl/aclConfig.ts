export type TTypePermission = 'admin' | 'fe_tech_support' | 'infra_admin' | 'cs_admin'

export type TPermissions = 'view' | 'add' | 'edit' | 'delete'

interface IRolePermissions {
	[page: string]: TPermissions[]
}

interface ACLConfig {
	groups: {
		[groupName: string]: string[] // group -> roles
	}
	roles: {
		[roleName: string]: IRolePermissions
	}
}

export enum PortalUserRolesEnum {
	ADMIN = 19,
	FE_TECH_SUPPORT = 26,
	INFRA_ADMIN = 28,
	CS_ADMIN = 29
}

export enum PortalUserRoleTypesEnum {
	ADMIN = 'admin',
	FE_TECH_SUPPORT = 'fe_tech_support',
	INFRA_ADMIN = 'infra_admin',
	CS_ADMIN = 'cs_admin'
}

export enum PortalUserGroupsEnum {
	ADMIN = 'admin',
	FE_TECH_SUPPORT = 'feTechSupport',
	INFRA_ADMIN = 'infraAdmin',
	CS_ADMIN = 'csAdmin'
}

export const ticketTypesLimit: Record<string, number[]> = {
	fe_tech_support: [1, 2, 3]
}

export const ACL: ACLConfig = {
	groups: {
		admin: ['admin'],
		feTechSupport: ['fe_tech_support'],
		infraAdmin: ['infra_admin'],
		csAdmin: ['cs_admin']
	},
	roles: {
		admin: {
			dashboard: ['view'],
			company: ['view', 'add', 'edit'],
			user: ['view', 'add', 'edit'],
			ticket: ['view', 'add', 'edit'],
			article: ['view', 'add', 'edit']
		},
		fe_tech_support: {
			ticket: ['view']
		},
		cs_admin: {
			'system-notices': ['view', 'add', 'edit']
		},
		infra_admin: {
			maintenance: ['view', 'add'],
			'system-notices': ['view', 'add', 'edit']
		}
	}
}
