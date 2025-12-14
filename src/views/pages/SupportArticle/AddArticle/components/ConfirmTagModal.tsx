import { FC } from 'react'
import { Button } from '@standage-jp/digitrad-ui/Control/Buttons/Button'
import Dialog from '@standage-jp/digitrad-ui/Atoms/Dialog'
import { useTranslation } from 'react-i18next'
import { AlertTriangle } from 'react-feather'

interface ConfirmTagModalProps {
	isOpen: boolean
	onClose: () => void
	onConfirm: () => void
	title?: string | null
}

export const ConfirmTagModal: FC<ConfirmTagModalProps> = ({ onClose, onConfirm, title, isOpen }) => {
	const { t } = useTranslation()

	return (
		<Dialog isOpen={isOpen} toggle={onClose} w={600}>
			<div className='tw-p-4'>
				<h3 className='tw-text-left tw-text-primary-base'>{title ?? ''}</h3>

				<div className='tw-mt-4 tw-border-l-2 tw-border-primary-base tw-bg-primary-base/5 tw-px-4 tw-py-4 tw-text-left'>
					<div className='tw-flex tw-items-center tw-gap-2'>
						<AlertTriangle size={20} className='tw-text-primary-base' />
						<p className='tw-text-primary-base'>{t('article.change_language.warning')}</p>
					</div>
					<p className='tw-mt-2 tw-text-positive-weak'>{t('article.change_language.warning_message')}</p>
				</div>

				<div className='tw-mt-4 tw-flex tw-justify-center tw-gap-4'>
					<Button onClick={onClose} color='secondary'>
						{t('article.common.btn_cancel')}
					</Button>
					<Button onClick={onConfirm} color='primary'>
						{t('article.common.btn_proceed')}
					</Button>
				</div>
			</div>
		</Dialog>
	)
}
