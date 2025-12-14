import { createBrowserRouter, RouteObject } from 'react-router-dom'
import { PATH, PATH_PREFIX } from './path'
import { CompanyPage, DashboardPage, HomePage, SupportArticlePage, SupportTicketPage, UserPage } from '@/views/pages'
import PrivateRoute from './PrivateRoute'
import AddUserPage from '@/views/pages/Users/AddUser'
import EditUserPage from '@/views/pages/Users/EditUser'
import EditCompanyPage from '@/views/pages/Company/EditCompany'
import AddCompanyPage from '@/views/pages/Company/AddCompany'
import AddTicketPage from '@/views/pages/SupportTicket/AddTicket'
import EditArticlePage from '@/views/pages/SupportArticle/EditArticle'
import AddArticlePage from '@/views/pages/SupportArticle/AddArticle'
import App from '@/App'
import { TPermissions } from '@/acl/aclConfig'
import MaintenancePage from '@/views/pages/SystemNotices/Maintenance'
import OtherNoticesPage from '@/views/pages/SystemNotices/OtherNotices'

export const routes: (RouteObject & {
	/**
	 * Temporary solution to store ACL permission in meta
	 */
	meta?: {
		page?: string
		action?: TPermissions
	}
})[] = [
	{
		path: PATH.HOME,
		element: <HomePage />,
		meta: {
			page: 'home',
			action: 'view'
		}
	},
	{
		path: PATH.DASHBOARD,
		element: (
			<PrivateRoute page='dashboard' action='view'>
				<DashboardPage />
			</PrivateRoute>
		),
		meta: {
			page: 'dashboard',
			action: 'view'
		}
	},
	{
		path: PATH.COMPANY,
		element: (
			<PrivateRoute page='company' action='view'>
				<CompanyPage />
			</PrivateRoute>
		),
		meta: {
			page: 'company',
			action: 'view'
		}
	},
	{
		path: PATH.USER,
		element: (
			<PrivateRoute page='user' action='view'>
				<UserPage />
			</PrivateRoute>
		),
		meta: {
			page: 'user',
			action: 'view'
		}
	},
	{
		path: PATH.ADD_USER,
		element: (
			<PrivateRoute page='user' action='add'>
				<AddUserPage />
			</PrivateRoute>
		),
		meta: {
			page: 'user',
			action: 'add'
		}
	},
	{
		path: PATH.EDIT_USER,
		element: (
			<PrivateRoute page='user' action='edit'>
				<EditUserPage />
			</PrivateRoute>
		),
		meta: {
			page: 'user',
			action: 'edit'
		}
	},
	{
		path: PATH.ADD_COMPANY,
		element: (
			<PrivateRoute page='company' action='add'>
				<AddCompanyPage />
			</PrivateRoute>
		),
		meta: {
			page: 'company',
			action: 'add'
		}
	},
	{
		path: PATH.EDIT_COMPANY,
		element: (
			<PrivateRoute page='company' action='edit'>
				<EditCompanyPage />
			</PrivateRoute>
		),
		meta: {
			page: 'company',
			action: 'edit'
		}
	},
	{
		path: PATH.TICKET,
		element: (
			<PrivateRoute page='ticket' action='view'>
				<SupportTicketPage />
			</PrivateRoute>
		),
		meta: {
			page: 'ticket',
			action: 'view'
		}
	},
	{
		path: PATH.ADD_TICKET,
		element: (
			<PrivateRoute page='ticket' action='add'>
				<AddTicketPage />
			</PrivateRoute>
		),
		meta: {
			page: 'ticket',
			action: 'add'
		}
	},
	{
		path: PATH.ARTICLE,
		element: (
			<PrivateRoute page='article' action='view'>
				<SupportArticlePage />
			</PrivateRoute>
		),
		meta: {
			page: 'article',
			action: 'view'
		}
	},
	{
		path: PATH.EDIT_ARTICLE,
		element: (
			<PrivateRoute page='article' action='edit'>
				<EditArticlePage />
			</PrivateRoute>
		),
		meta: {
			page: 'article',
			action: 'edit'
		}
	},
	{
		path: PATH.ADD_ARTICLE,
		element: (
			<PrivateRoute page='article' action='add'>
				<AddArticlePage />
			</PrivateRoute>
		),
		meta: {
			page: 'article',
			action: 'add'
		}
	},
	{
		path: PATH.ADD_LOCALIZED_ARTICLE,
		element: (
			<PrivateRoute page='article' action='add'>
				<AddArticlePage />
			</PrivateRoute>
		),
		meta: {
			page: 'article',
			action: 'add'
		}
	},
	{
		path: PATH.MAINTENANCE,
		element: (
			<PrivateRoute page='maintenance' action='view'>
				<MaintenancePage />
			</PrivateRoute>
		),
		meta: {
			page: 'maintenance',
			action: 'view' as const
		}
	},
	{
		path: PATH.OTHER_NOTICES,
		element: (
			<PrivateRoute page='system-notices' action='view'>
				<OtherNoticesPage />
			</PrivateRoute>
		),
		meta: {
			page: 'system-notices',
			action: 'view'
		}
	}
]

export const router = createBrowserRouter(
	[
		{
			element: <App />,
			children: [...routes]
		}
	],
	{
		basename: PATH_PREFIX
	}
)
