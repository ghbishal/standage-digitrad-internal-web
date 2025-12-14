export const PATH_PREFIX = process.env.PATH_PREFIX ?? ''

export const PATH = {
	HOME: '',
	LOGIN: '/login',
	DASHBOARD: '/dashboard',
	COMPANY: '/company',
	ADD_COMPANY: '/company/add',
	EDIT_COMPANY: '/company/:companySid/edit',
	USER: '/user',
	ADD_USER: '/user/add',
	EDIT_USER: '/user/:userSid/edit',
	TICKET: '/tickets',
	ADD_TICKET: '/tickets/add',
	ARTICLE: '/articles',
	ADD_ARTICLE: '/articles/add',
	ADD_LOCALIZED_ARTICLE: '/articles/:articleSid?/add/:langId?',
	EDIT_ARTICLE: '/articles/:articleSid/edit/:langId',
	MAINTENANCE: '/system-notices/maintenance',
	OTHER_NOTICES: '/system-notices/others'
}

export const buildPath = (template: string, params: Record<string, string | number> = {}): string => {
	return template
		.replace(/:(\w+)\??/g, (_, key) => {
			return params[key] !== undefined ? String(params[key]) : ''
		})
		.replace(/\/+/g, '/')
		.replace(/\/$/, '') // Remove duplicate slashes and trailing slash
}
