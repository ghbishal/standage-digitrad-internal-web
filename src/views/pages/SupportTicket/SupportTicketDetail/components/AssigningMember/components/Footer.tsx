import { FC } from 'react'
import { Button } from '@standage-jp/digitrad-ui/Control/Buttons/Button'
import { useTranslation } from 'react-i18next'
import { ChevronRight } from 'react-feather'
import { useTicketStore } from '@/views/pages/SupportTicket/store/ticketStore'
import { TSupportTicketAssignee } from '@/models'

interface FooterAssignModalProps {
	assignedMembers: TSupportTicketAssignee[] | null
	onClose: () => void
	onSaveAssignMembers?: () => void
}

const FooterAssignModal: FC<FooterAssignModalProps> = ({ assignedMembers, onClose, onSaveAssignMembers }) => {
	const { t } = useTranslation()
	const { isLoading } = useTicketStore()

	const handleAssignUser = () => {
		if (onSaveAssignMembers) onSaveAssignMembers()
	}

	const handleCancel = () => {
		onClose()
	}

	const isSubmitDisabled = !assignedMembers?.length || isLoading

	return (
		<div className='tw-flex tw-items-center tw-justify-between tw-border-t tw-border-trans-muted tw-p-4'>
			<Button type='button' width={160} size='lg' outline onClick={handleCancel} disabled={isLoading}>
				{t('common.cancel')}
			</Button>
			<Button
				className='tw-grid tw-grid-cols-[1fr_auto] tw-items-center tw-space-x-1'
				type='button'
				width={160}
				color='primary'
				size='lg'
				onClick={handleAssignUser}
				isLoading={isLoading}
				disabled={isSubmitDisabled}
			>
				{t('ticket.ticket_detail.ticket_modal.assign_member.footer.btnOk')}
				<ChevronRight size={16} />
			</Button>
		</div>
	)
}

export default FooterAssignModal
