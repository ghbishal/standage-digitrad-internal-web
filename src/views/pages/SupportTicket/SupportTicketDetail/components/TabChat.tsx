import { ChatHOC, ChatConfig, SharedChatEventTypeToPostConfig } from '@standage-jp/digitrad-ui/Feature/ChatHOC'
import { FC, useEffect, useMemo, useState } from 'react'
import {
	getEventCompanyTopicFromEncodedTicketId,
	getEventMainTopicFromEncodedTicketId,
	canPostMessage,
	parseStatusTransition,
	TEventStatusChangeExtraData
} from '@/utilities'
import { useTranslation } from 'react-i18next'
import StatusTransitionChatElement from '@standage-jp/digitrad-ui/Molecules/StatusTransitionChatElement'
import dayjs from 'dayjs'
import { useCurrentUser, useGetTicketByEncodedTicketId } from '@/api'
import useHashSplit from '../hooks/useHashSplit'
import { checkTypePermission } from '@/acl/usePermission'

const { REACT_APP_STANDAGE_COMPANY_UUID } = import.meta.env

interface TabChatProps {
	tabId: 'external-chat' | 'internal-chat'
}

const TabChat: FC<TabChatProps> = ({ tabId }) => {
	const { t } = useTranslation()
	const { data: currentUser } = useCurrentUser()

	const { encodedTicketId, activeTab } = useHashSplit()
	const { data: ticket } = useGetTicketByEncodedTicketId(encodedTicketId)

	const [tabViewed, setTabViewed] = useState(activeTab === tabId)

	const { channelId, topic, eventTypeIds } = useMemo(() => {
		if (!ticket) return {}
		return {
			channelId: ticket.eventChannelId,
			eventTypeIds: tabId === 'internal-chat' ? [2] : [9, 6],
			topic:
				tabId === 'internal-chat'
					? getEventCompanyTopicFromEncodedTicketId(ticket.encodedTicketId, REACT_APP_STANDAGE_COMPANY_UUID)
					: getEventMainTopicFromEncodedTicketId(ticket.encodedTicketId)
		}
	}, [tabId, ticket])

	useEffect(() => {
		if (activeTab === tabId && !tabViewed) {
			setTabViewed(true)
		}
	}, [activeTab, setTabViewed, tabId, tabViewed, ticket])

	const getEventTypes = useMemo((): Pick<ChatConfig, 'eventTypesToLoad' | 'eventTypesToPost'> => {
		const optionPostConfig: SharedChatEventTypeToPostConfig = {}
		if (tabId === 'external-chat' && currentUser && ticket) {
			const shouldNotPreventPosting = canPostMessage(ticket, currentUser)

			if (!shouldNotPreventPosting) {
				optionPostConfig.preventPosting = true
			}
		}

		return {
			eventTypesToLoad: new Map(
				eventTypeIds?.map(eventTypeId => [
					eventTypeId,
					usefulData => {
						const { event } = usefulData
						if (event.eventTypeId === 6) {
							const { currentStatus, nextStatus } = parseStatusTransition(event.extra as TEventStatusChangeExtraData)
							return {
								posterRendering: 'exclude',
								showTime: false,
								preserveChatMargins: false,
								showReadIndicators: false,
								component: (
									<StatusTransitionChatElement
										className='tw-m-0 tw-w-full'
										timestamp={dayjs(event.createdAt).format('HH:mm')}
										currentStatus={currentStatus ? t(`cui_status_transition.${currentStatus.localize}`) : undefined}
										currentStatusColor={currentStatus?.color}
										nextStatus={nextStatus ? t(`cui_status_transition.${nextStatus.localize}`) : undefined}
										nextStatusColor={nextStatus?.color}
									/>
								)
							}
						}
						return undefined
					}
				])
			),
			eventTypesToPost: new Map(eventTypeIds?.map(eventTypeId => [eventTypeId, optionPostConfig]))
		}
	}, [tabId, currentUser, ticket, eventTypeIds, t])

	if (!currentUser || !channelId || !topic || !tabViewed) return null

	return (
		<ChatHOC
			chatConfigs={[
				{
					channelId: channelId,
					topic: topic,
					allowShowDebugInfo:
						tabId === 'external-chat' ? checkTypePermission('admin') || checkTypePermission('fe_tech_support') : false,
					mention: {
						searchForCompanyUuid: REACT_APP_STANDAGE_COMPANY_UUID
					},
					filters: {},
					...getEventTypes
				}
			]}
		/>
	)
}

export default TabChat
