import { checkGroupPermission } from '@/acl/usePermission'
import { getRouteInfo } from './helpers/route'

export const checkRoutesAllowed = (paths: string[]): boolean => {
	return paths.some(path => {
		const routeInfo = getRouteInfo(path)
		if (routeInfo && routeInfo.meta?.page && routeInfo.meta?.action) {
			return checkGroupPermission(routeInfo.meta.page, routeInfo.meta.action)
		}
		return true
	})
}
