import { useCallback } from 'react'
import {
	NotificationProvider,
	NotificationConsumer,
	TNotificationItem,
	EventTypeIdToLoadConfig
} from '@standage-jp/digitrad-ui/Feature/NotificationHOC'
import { useNavigate } from 'react-router-dom'
import { PATH } from '@/router/path'
import { useCurrentUser } from '@/api'
import { FileServiceProvider } from '@standage-jp/digitrad-ui/providers/FileServiceProvider'
import { getFileUploadAxios } from '@/utilities'
import { ExportCSV } from '@standage-jp/digitrad-ui/Feature/NotificationHOC/events'

export const NotificationContentComponent = () => {
	const navigate = useNavigate()
	const { data: currentUser } = useCurrentUser()

	/**
	 * This filter which event type of noticafition will display. Event type explanation:
	 * 1: Main chat
	 * 2: Exeternal chat (only user relate with Standage company who has permission)
	 * 6: Support icket status change
	 * 7: Support ticket comment (not used)
	 * TODO: Need dynamic component render for each event type like status transition (6)
	 */

	const handleNotificationClick = useCallback(
		(notifications: TNotificationItem[]) => {
			const latestNotification = notifications[0]
			const externalContextChannel = latestNotification?.event?.channel?.externalContext
			if (externalContextChannel && 'ticketId' in externalContextChannel) {
				navigate(
					`${PATH.TICKET}#modal/${externalContextChannel.ticketId}${latestNotification.event?.eventTypeId === 2 ? '/internal-chat' : ''}`
				)
			}
		},
		[navigate]
	)

	if (!currentUser) return null
	return (
		<section className='tw-flex tw-items-center tw-justify-center' data-testid='NotificationContentComponent'>
			<FileServiceProvider axios={getFileUploadAxios()}>
				<NotificationProvider>
					<NotificationConsumer
						notificationQuery={{
							eventTypeIds: [2, 6, 9, 37, 32],
							topicPatterns: ['sup/%', 'auth/%/_downloads', 'system/other_info/all', 'system/other_info/int']
						}}
						eventTypeIdToLoad={
							new Map<number, EventTypeIdToLoadConfig>([
								[
									6,
									() => ({
										isInternalUser: true
									})
								],
								[37, ExportCSV]
							])
						}
						onClickNotification={handleNotificationClick}
					/>
				</NotificationProvider>
			</FileServiceProvider>
		</section>
	)
}
