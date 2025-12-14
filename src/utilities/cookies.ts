import Cookies from 'js-cookie'
import { BroadcastChannel } from 'broadcast-channel'
import { BROADCAST_CHANNEL_MESSAGE, BROADCAST_CHANNEL_NAME } from '.'

// 'getToken' action
export const postMessageGetAccessToken = () => {
	const bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME)
	bc.postMessage(BROADCAST_CHANNEL_MESSAGE)
	bc.close()
}

const userUuidEnv = 'userUuid'
export const getUserUuidEnv = (): string => Cookies.get(userUuidEnv) || ''
