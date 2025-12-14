import { Suspense, useCallback, useEffect, useMemo } from 'react'
import Notification from '@standage-jp/digitrad-ui/Molecules/Notification'
import AuthIframe from '@standage-jp/digitrad-ui/Atoms/AuthIframe'
import { tokenInstance, socketInstance } from './configs/networkManager'
import useGlobalState from './store/useGlobalState'
import { Outlet } from 'react-router-dom'
import { useCurrentUser, useLogout } from './api'
import AxiosWrapper from './configs/axiosClient'
import { FileServiceProvider } from '@standage-jp/digitrad-ui/providers/FileServiceProvider'
import { AxiosInstance } from 'axios'
import { SystemMaintenanceProvider } from '@standage-jp/digitrad-ui/providers/SystemMaintenanceProvider'
import { useEndMaintenance } from './api/systemNotice'
import { checkGroupPermission } from './acl/usePermission'
import { MainLayout } from './views/layout'

const { REACT_APP_FILE_BACKEND_URL, REACT_APP_EVENT_MAINTENANCE_CHANNEL_ID } = import.meta.env
const fileUploadAxios: AxiosInstance = new AxiosWrapper(REACT_APP_FILE_BACKEND_URL).getAxiosInstance()

function App() {
	const { data: currentUser } = useCurrentUser()
	const { mutateAsync: logout } = useLogout()

	const [currentUuidEnv, setCurrentUuidEnv] = useGlobalState(state => [state.currentUuidEnv, state.setCurrentUuidEnv])

	const { mutateAsync: endMaintenance, isPending } = useEndMaintenance()

	useEffect(() => {
		if (currentUser && !currentUuidEnv) {
			logout()
		} else if (currentUser && socketInstance?.connected === false) {
			socketInstance.open()
		}
	}, [currentUuidEnv, currentUser, logout])

	const canEndMaintenance = useMemo(() => {
		if (!currentUser) return false
		return checkGroupPermission('maintenance', 'add')
	}, [currentUser])

	const handleEndMaintenance = useCallback(async () => {
		if (isPending) return
		await endMaintenance()
	}, [endMaintenance, isPending])

	return (
		<FileServiceProvider axios={fileUploadAxios}>
			<Suspense fallback={null}>
				{/* AuthIframe will return null in case of isFrameWindow true so it will prevent nested Iframe */}
				<AuthIframe tokenInstance={tokenInstance} setUserUuidEnv={setCurrentUuidEnv} />
				<SystemMaintenanceProvider
					channelId={Number(REACT_APP_EVENT_MAINTENANCE_CHANNEL_ID)}
					allowMarkAsComplete={canEndMaintenance}
					onMarkAsCompleted={handleEndMaintenance}
				>
					<MainLayout>
						<Outlet />
					</MainLayout>
				</SystemMaintenanceProvider>
				<Notification height={'calc(-40px + 100vh - 62px)'} />
			</Suspense>
		</FileServiceProvider>
	)
}

export default App
