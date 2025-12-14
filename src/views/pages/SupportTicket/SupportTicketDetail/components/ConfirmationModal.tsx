import { FC } from 'react'
import { Button } from '@standage-jp/digitrad-ui/Control/Buttons/Button'
import Dialog from '@standage-jp/digitrad-ui/Atoms/Dialog'
import { useTranslation } from 'react-i18next'

interface ConfirmationModalProps {
	isOpen: boolean
	onClose: () => void
	onConfirm: () => void
	title?: string
	message?: string
	confirmText?: string
	cancelText?: string
	confirmButtonProps?: { disabled?: boolean }
	width?: number
}

const ConfirmationModal: FC<ConfirmationModalProps> = ({
	isOpen,
	onClose,
	onConfirm,
	title,
	message,
	confirmText,
	cancelText,
	confirmButtonProps,
	width
}) => {
	const { t } = useTranslation()

	return (
		<Dialog isOpen={isOpen} toggle={onClose} w={width ?? 600} className={'tw-z-[100000]'}>
			<div className='tw-p-4 tw-text-center'>
				<h3>{title || t('common.confirmation.title')}</h3>
				<p>{message || t('common.confirmation.message')}</p>
				<div className='tw-mt-4 tw-flex tw-justify-center tw-gap-8'>
					<Button onClick={onClose} color='secondary'>
						{cancelText || t('common.confirmation.cancel')}
					</Button>
					<Button onClick={onConfirm} color='primary' disabled={confirmButtonProps?.disabled}>
						{confirmText || t('common.confirmation.confirm')}
					</Button>
				</div>
			</div>
		</Dialog>
	)
}

export default ConfirmationModal
