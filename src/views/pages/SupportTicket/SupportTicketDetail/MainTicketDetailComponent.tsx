import TicketLayoutRight from '@standage-jp/digitrad-ui/Molecules/TicketLayoutRight'
import useHashSplit from './hooks/useHashSplit'
import { useTranslation } from 'react-i18next'
import TabChat from './components/TabChat'
import { useCallback, useMemo } from 'react'
import TabTicketDetailComponent from './components/TabTicketDetailComponent'
import TabChangeLog from './components/TabChangeLog'
import { useNavigate } from 'react-router-dom'
import { PATH } from '@/router/path'

const MainTicketDetailComponent = () => {
	const { t } = useTranslation()
	const navigate = useNavigate()

	const { encodedTicketId, activeTab } = useHashSplit()

	const handleChangeTab = useCallback(
		(nextTab: string) => {
			if (activeTab !== nextTab) {
				window.location.hash = `modal/${encodedTicketId}/${nextTab}`
			}
		},
		[activeTab, encodedTicketId]
	)

	const tabContents = useMemo(
		() => [
			{
				tab: <span>{t('ticket.ticket_detail.tab_right.tab_external_chat')}</span>,
				tabId: 'external-chat',
				component: () => <TabChat tabId='external-chat' />,
				isShow: true,
				isDisabled: false
			},
			{
				tab: <span>{t('ticket.ticket_detail.tab_right.tab_internal_chat')}</span>,
				tabId: 'internal-chat',
				component: () => <TabChat tabId='internal-chat' />,
				isShow: true,
				isDisabled: false
			},
			{
				tab: <span>{t('ticket.ticket_detail.tab_right.tab_details')}</span>,
				tabId: 'detail',
				component: TabTicketDetailComponent,
				isShow: true,
				isDisabled: false
			},
			{
				tab: <span>{t('ticket.ticket_detail.tab_right.tab_change_log')}</span>,
				tabId: 'change-log',
				component: () => <TabChangeLog tabId='change-log' />,
				isShow: true,
				isDisabled: false
			}
		],
		[t]
	)

	return (
		<TicketLayoutRight
			customTabContentClass='tw-p-0'
			components={tabContents}
			activeTab={activeTab}
			emitActiveTab={handleChangeTab}
			onCloseModal={() => {
				navigate(PATH.TICKET, { replace: true })
			}}
		/>
	)
}

export default MainTicketDetailComponent
