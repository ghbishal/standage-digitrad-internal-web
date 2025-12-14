import { useCurrentUser } from '@/api'
import { PATH } from '@/router/path'
import Logo from '@standage-jp/digitrad-ui/Atoms/Logo'
import { MainLayout as MainLayoutComponent } from '@standage-jp/digitrad-ui/Layout/MainLayout'
import { FC, ReactNode, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { NotificationContentComponent } from './Header/components/NotifcationContentComponent'
import { useSideBar } from './useSideBar'
import AuthButton from '@standage-jp/digitrad-ui/Atoms/AuthButton'
import { FileServiceProvider } from '@standage-jp/digitrad-ui/providers/FileServiceProvider'
import SupportWidget, { TSupportWidgetRef } from '@standage-jp/digitrad-ui/Organisms/SupportWidget'
import { getFileUploadAxios } from '@/utilities'

interface IMainLayoutProps extends React.HTMLAttributes<HTMLDivElement> {
	children: ReactNode
}
const MainLayout: FC<IMainLayoutProps> = props => {
	const { children } = props
	const { data: currentUser, isLoading } = useCurrentUser()
	const navigate = useNavigate()
	const supportWidgetRef = useRef<TSupportWidgetRef>(null)

	const { selectedItem, sidebarItems } = useSideBar(currentUser?.uuid)

	return (
		<MainLayoutComponent
			logo={
				<Link to={PATH.DASHBOARD}>
					<Logo />
				</Link>
			}
			loginButton={
				<AuthButton hidden={isLoading || !!currentUser} authPath={import.meta.env.REACT_APP_ADMIN_FRONTEND_URL} />
			}
			userDropDownOptions={[]}
			isLoggedIn={!isLoading && !!currentUser}
			userData={currentUser}
			onUserDropDownEmit={option => {
				if (option.value === 'cui_layout.header.logout') {
					navigate(PATH.HOME)
				}
			}}
			sideBarNavigation={{
				menu: sidebarItems,
				selectedItem: selectedItem,
				showTabs: false
			}}
			notification={currentUser ? <NotificationContentComponent /> : undefined}
			isShowSupportWidget
			openSupportWidget={() => {
				supportWidgetRef.current?.onToggle()
			}}
		>
			<div className='tw-flex tw-size-full tw-flex-col tw-p-6'>
				{!!currentUser && (
					<FileServiceProvider axios={getFileUploadAxios()}>
						<SupportWidget ref={supportWidgetRef} defaultOpen={false} projectId={3} />
					</FileServiceProvider>
				)}
				{children}
			</div>
		</MainLayoutComponent>
	)
}
export default MainLayout
