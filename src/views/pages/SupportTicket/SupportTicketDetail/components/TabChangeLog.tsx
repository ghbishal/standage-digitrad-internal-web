import { ChangeLog } from '@standage-jp/digitrad-ui/Feature/ChangeLog'
import { useGetTicketByEncodedTicketId } from '@/api'
import useHashSplit from '../hooks/useHashSplit'
import { getLangId } from '@/utilities'
import { useTranslation } from 'react-i18next'
import { getEventMainTopicFromEncodedTicketId } from '@/utilities/helpers'

interface TabChangeLogProps {
	tabId: 'change-log'
}

const TabChangeLog = ({ tabId }: TabChangeLogProps) => {
	const { i18n, t } = useTranslation()
	const { encodedTicketId, activeTab } = useHashSplit()
	const { data: ticket, isLoading: isLoadingTicket } = useGetTicketByEncodedTicketId(encodedTicketId)

	const langId = getLangId(i18n.language)
	const topic = ticket?.encodedTicketId ? getEventMainTopicFromEncodedTicketId(ticket.encodedTicketId) : undefined

	if (isLoadingTicket) {
		return <div className='tw-flex tw-h-full tw-items-center tw-justify-center'>Loading...</div>
	}

	if (!ticket) {
		return <div className='tw-flex tw-h-full tw-items-center tw-justify-center'>Ticket not found</div>
	}

	return (
		<div className='tw-h-full tw-overflow-y-auto'>
			{activeTab === tabId && (
				<ChangeLog
					className='tw-shadow-none tw-border-0'
					title={t('ticket.ticket_detail.change_log.title')}
					eventConfig={{
						langId,
						topic,
						channelId: ticket.eventChannelId,
						eventTypeIds: [6, 10, 11]
					}}
					showDetails={true}
				/>
			)}
		</div>
	)
}

export default TabChangeLog
