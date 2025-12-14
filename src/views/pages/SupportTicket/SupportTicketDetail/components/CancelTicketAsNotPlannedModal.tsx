import { Button } from '@standage-jp/digitrad-ui/Control/Buttons/Button'
import Dialog from '@standage-jp/digitrad-ui/Atoms/Dialog'
import { FC } from 'react'
import { useTranslation } from 'react-i18next'

interface CancelTicketAsNotPlannedModalProps {
	isOpen: boolean
	toggle: () => void
	onProceed: () => void
}

const CancelTicketAsNotPlannedModal: FC<CancelTicketAsNotPlannedModalProps> = ({ isOpen, toggle, onProceed }) => {
	const { t } = useTranslation()

	return (
		<Dialog isOpen={isOpen} w={600} toggle={toggle}>
			<div className='tw-flex tw-flex-col tw-items-center tw-space-y-5 tw-px-[3.75rem] tw-py-10'>
				<h4 className='tw-text-h4 tw-font-bold'>{t('ticket.ticket_detail.ticket_modal.cancel_ticket.title')}</h4>
				<p className='tw-w-full tw-whitespace-pre tw-text-center tw-text-base tw-text-positive-normal'>
					{t('ticket.ticket_detail.ticket_modal.cancel_ticket.description')}
				</p>
				<div className='tw-flex tw-gap-2'>
					<Button onClick={onProceed}>{t('common.proceed')}</Button>
					<Button color='secondary' className='!tw-bg-secondary-base' onClick={toggle}>
						{t('common.cancel')}
					</Button>
				</div>
			</div>
		</Dialog>
	)
}

export default CancelTicketAsNotPlannedModal
