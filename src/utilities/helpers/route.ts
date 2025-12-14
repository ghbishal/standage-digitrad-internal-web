import { routes } from '@/router'

export const getRouteInfo = (path: string) => {
	return routes.find(route => route.path === path) ?? null
}
