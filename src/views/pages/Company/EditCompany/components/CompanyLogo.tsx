import Company from '@standage-jp/digitrad-ui/Atoms/Icons/Company'
import { useTranslation } from 'react-i18next'

type CompanyLogoProps = {
	src?: string | null
}

export default function CompanyLogo({ src }: CompanyLogoProps) {
	const { t } = useTranslation()
	return (
		<div className='tw-flex tw-flex-row tw-items-center tw-justify-start tw-gap-4 tw-px-4 tw-py-3'>
			<h4 className='tw-flex-[0_0_8rem] tw-text-base tw-text-positive-strong'>{t('companies.general_info.logo')}</h4>
			{src && <img className='tw-h-24 tw-w-auto' src={src} alt='logo' />}
			{!src && (
				<div
					style={{
						background:
							'repeating-conic-gradient(rgba(255, 255, 255, 0.7) 0%, rgba(255, 255, 255, 0.7) 25%, rgba(108, 124, 147, 0.08) 0%, rgba(108, 124, 147, 0.08) 50%) 0px 0px / 8px 8px'
					}}
					className='tw-relative tw-flex tw-h-24 tw-w-56 tw-items-center tw-justify-center tw-overflow-hidden tw-rounded-lg tw-border tw-border-solid tw-border-trans-muted'
				>
					<Company size={54} color='#0000001a' />
				</div>
			)}
		</div>
	)
}
