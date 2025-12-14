import { useTranslation } from 'react-i18next'
import { Button } from '@standage-jp/digitrad-ui/Control/Buttons/Button'
import Dialog from '@standage-jp/digitrad-ui/Atoms/Dialog'
import TicketLayout from '@standage-jp/digitrad-ui/Molecules/TicketLayout'
import { useNavigate } from 'react-router-dom'
import { useGetTicketByEncodedTicketId } from '@/api'
import { PATH } from '@/router/path'
import useHashSplit from './hooks/useHashSplit'
import SidebarTicketDetailComponent from './SidebarTicketDetailComponent'
import MainTicketDetailComponent from './MainTicketDetailComponent'
import Spinner from '@standage-jp/digitrad-ui/Atoms/Spinner'
import { useState } from 'react'
import ConfirmationModal from './components/ConfirmationModal'

const ModalSupportTicketDetail = () => {
	const { t } = useTranslation()
	const navigate = useNavigate()

	const { encodedTicketId } = useHashSplit()

	// Only fetch ticket data when ticketId is valid
	const { isError, isLoading } = useGetTicketByEncodedTicketId(encodedTicketId)

	const [showConfirmModal, setShowConfirmModal] = useState(false)

	const handleConfirmClose = () => {
		setShowConfirmModal(false)
	}

	return (
		<Dialog
			isOpen={!!encodedTicketId}
			toggle={() => {
				navigate(PATH.TICKET, { replace: true })
			}}
			h='calc(100% - 32px)'
			w={isError ? 600 : undefined}
		>
			{isError && (
				<div className='tw-p-4 tw-text-center'>
					<p className='tw-mb-2 tw-text-h4'>{t('ticket.common.error_loading_ticket')}</p>
					<Button onClick={() => navigate(PATH.TICKET)}>{t('ticket.common.back_to_list')}</Button>
				</div>
			)}
			{isLoading && (
				<div className='tw-flex tw-h-[calc(100vh-32px)] tw-items-center tw-justify-center'>
					<Spinner type='loader' size='lg' />
				</div>
			)}
			{!isError && !isLoading && <TicketLayout left={SidebarTicketDetailComponent} right={MainTicketDetailComponent} />}
			<ConfirmationModal
				isOpen={showConfirmModal}
				onClose={() => setShowConfirmModal(false)}
				onConfirm={handleConfirmClose}
				title={t('ticket.ticket_detail.ticket_modal.confirm_modal.confirm_unsaved_changes_title')}
				message={t('ticket.ticket_detail.ticket_modal.confirm_modal.confirm_unsaved_changes_description')}
				confirmText={t('common.confirm')}
				cancelText={t('common.cancel')}
			/>
		</Dialog>
	)
}

export default ModalSupportTicketDetail
