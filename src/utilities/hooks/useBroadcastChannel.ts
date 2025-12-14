import { useEffect, useRef } from 'react'
import { BroadcastChannel } from 'broadcast-channel'

type BroadcastChannelEvent = MessageEvent

export const useBroadcastChannel = (
	bcChannel: string,
	eventMsgHandle?: (event: BroadcastChannelEvent) => void
): BroadcastChannel | null => {
	const bcRef = useRef<BroadcastChannel | null>(null)

	useEffect(() => {
		if (!bcRef.current) {
			bcRef.current = new BroadcastChannel(bcChannel)
			if (eventMsgHandle) {
				bcRef.current.onmessage = event => {
					eventMsgHandle({ data: event } as BroadcastChannelEvent)
				}
			}
		}
	}, [bcChannel, eventMsgHandle])

	return bcRef.current
}
