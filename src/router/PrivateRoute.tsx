import { TPermissions } from '@/acl/aclConfig'
import { checkGroupPermission } from '@/acl/usePermission'
import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { PATH } from './path'
import { getUserUuidEnv } from '@/utilities'
import Spinner from '@standage-jp/digitrad-ui/Atoms/Spinner'
import { useCurrentUser } from '@/api'

export interface PrivateRouteProps {
	children: ReactNode
	page?: string
	action?: TPermissions
}

const PrivateRoute = ({ children, page, action }: PrivateRouteProps) => {
	const currentUuidEnv = getUserUuidEnv()
	const { data: currentUser } = useCurrentUser()
	const pageAllowed = !!page && !!action && checkGroupPermission(page, action)

	/**
	 * If uuid have set in cookie and wait for user data to be fetched too
	 */
	if (currentUuidEnv && !currentUser) {
		return (
			<div className='tw-flex tw-size-full tw-items-center tw-justify-center'>
				<Spinner size='xl' type='loader' />
			</div>
		)
	}

	/**
	 * After that we declide if user is allowed to access the page
	 */
	if (!currentUser || (currentUser && !pageAllowed)) {
		return <Navigate replace to={PATH.HOME} />
	}

	return children
}

export default PrivateRoute
