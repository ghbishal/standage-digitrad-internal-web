import { appLayoutSideBar, checkRoutesAllowed, getSidebarPathsMap, SidebarMenuItem } from '@/utilities'
import { MenuItem, MenuItemOrDivider } from '@standage-jp/digitrad-ui/Layout/MainLayout'
import { useCallback, useMemo } from 'react'
import { Link, useLocation } from 'react-router-dom'

function matchPath(routePattern: string, inputPath: string): boolean {
	const regexString = routePattern
		.replace(/:([^/]+)/g, '[^/]+') // Replace `:param` with wildcard
		.replace(/\//g, '\\/') // Escape `/` for RegExp

	const regex = new RegExp(`^${regexString}$`)
	return regex.test(inputPath)
}

export const useSideBar = (userUuid: string | undefined) => {
	const location = useLocation()
	const isRouteAllowed = checkRoutesAllowed([location.pathname])

	const selectedItem = useMemo(() => {
		if (!isRouteAllowed) return ''

		const paths = getSidebarPathsMap()
		const key = Object.keys(paths).find(e => matchPath(paths[e], location.pathname))

		return key || ''
	}, [isRouteAllowed, location.pathname])

	const getMenuItem = useCallback(
		(item: SidebarMenuItem): MenuItem => {
			let disabled = false
			if (item.to) {
				disabled = !checkRoutesAllowed([item.to])
			}
			if (item.children?.length) {
				disabled = !checkRoutesAllowed(item.children.flatMap<string>(e => (e.to ? [e.to] : [])))
			}

			return {
				label: item.label,
				icon: item.icon,
				useI18n: true,
				render: item.to ? e => <Link to={disabled ? '#' : (item.to as string)}>{e}</Link> : undefined,
				disabled,
				children: item.children?.map(getMenuItem)
			}
		},
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[userUuid]
	)

	const sidebarItems = useMemo(() => {
		return appLayoutSideBar.map<MenuItemOrDivider>(e => {
			if (!e) return 'DIVIDER'

			return getMenuItem(e)
		})
	}, [getMenuItem])

	return { selectedItem, sidebarItems }
}
