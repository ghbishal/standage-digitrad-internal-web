import { FC } from 'react'
import { Button } from '@standage-jp/digitrad-ui/Control/Buttons/Button'
import Dialog from '@standage-jp/digitrad-ui/Atoms/Dialog'
import { useTranslation } from 'react-i18next'

interface StopFollowingModalProps {
	isOpen: boolean
	onClose: () => void
	onConfirm: () => void
	title?: string
	message?: string
	confirmText?: string
	cancelText?: string
	confirmButtonProps?: { disabled?: boolean }
	width?: number
	isLoadingConfirmButton?: boolean
}

const StopFollowingModal: FC<StopFollowingModalProps> = ({
	isOpen,
	onClose,
	onConfirm,
	title,
	message,
	confirmText,
	cancelText,
	confirmButtonProps,
	width,
	isLoadingConfirmButton
}) => {
	const { t } = useTranslation()

	return (
		<Dialog isOpen={isOpen} toggle={onClose} w={width ?? 600} className={'tw-z-[100000]'}>
			<div className='tw-p-4'>
				<h3 className='tw-text-[13px] tw-font-bold'>{title || t('common.confirmation.title')}</h3>
				<p className='tw-py-4 tw-text-[13px]'>{message || t('common.confirmation.message')}</p>
				<div className='tw-border-b tw-border-solid tw-border-trans-muted tw-px-6 tw-py-0 '></div>
				<div className='tw-mt-4 tw-flex tw-justify-end tw-gap-4'>
					<Button
						onClick={onClose}
						color='secondary'
						outline
						className='tw-items-center tw-border tw-border-primary-base tw-text-center tw-text-positive-weak'
					>
						{cancelText || t('common.confirmation.cancel')}
					</Button>
					<Button
						onClick={onConfirm}
						color='primary'
						disabled={confirmButtonProps?.disabled}
						isLoading={isLoadingConfirmButton}
					>
						{confirmText || t('common.confirmation.confirm')}
					</Button>
				</div>
			</div>
		</Dialog>
	)
}

export default StopFollowingModal
