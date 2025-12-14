import { networkManagerInstance as networkManager } from '@standage-jp/digitrad-ui/apiSdk'
import { external as externalCurrency } from '@standage-jp/digitrad-currency-api-sdk'
import { external as externalSupport } from '@standage-jp/digitrad-support-api-sdk'
import { external as externalInternal } from '@standage-jp/digitrad-internal-api-sdk'
import { external as externalFile } from '@standage-jp/digitrad-file-api-sdk'
import { external as externalEvent } from '@standage-jp/digitrad-event-api-sdk'
import { external as externalAdmin } from '@standage-jp/digitrad-admin-api-sdk'

const { REACT_APP_BACKEND_URL } = import.meta.env

export type ExternalClientPathsMap = {
	currency: externalCurrency.paths
	support: externalSupport.paths
	internal: externalInternal.paths
	file: externalFile.paths
	event: externalEvent.paths
	admin: externalAdmin.paths
}

export const networkManagerInstance: ReturnType<typeof networkManager.getInstance> = networkManager.getInstance({
	baseUrl: REACT_APP_BACKEND_URL,
	socketConfig: {
		socketUrl: '/event'
	}
})

export const socketInstance: ReturnType<typeof networkManagerInstance.getSocketInstance> =
	networkManagerInstance.getSocketInstance()

export const tokenInstance = networkManagerInstance.tokenInstance
