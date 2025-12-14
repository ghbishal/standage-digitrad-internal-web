import Spinner from '@standage-jp/digitrad-ui/Atoms/Spinner'
import { Button } from '@standage-jp/digitrad-ui/Control/Buttons/Button'
import { useTranslation } from 'react-i18next'

const FormLockingOverlay = ({ onClickRequestEdit }: { onClickRequestEdit: () => void }) => {
	const { t } = useTranslation()
	return (
		<div className='tw-absolute tw-inset-0 tw-z-10 tw-flex tw-flex-col tw-items-center tw-justify-center tw-gap-2 tw-rounded-lg tw-bg-white/80 tw-shadow-card'>
			<p className='tw-text-xl tw-flex tw-items-center tw-gap-2 tw-text-positive-normal'>
				<Spinner type='feather' size='md' color='#F8951D' />
				{t('form_shell.edit_locked')}
			</p>
			<Button className='tw-w-fit' onClick={onClickRequestEdit}>
				{t('form_shell.request_edit_btn')}
			</Button>
		</div>
	)
}

export default FormLockingOverlay
