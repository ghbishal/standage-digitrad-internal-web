import { useTranslation } from 'react-i18next'

const DashboardPage = () => {
	const { t } = useTranslation()
	return (
		<>
			<div className='tw-flex tw-h-full tw-w-full tw-flex-col tw-items-stretch tw-overflow-hidden tw-rounded-md tw-bg-negative-strong tw-shadow-card'>
				<section className='tw-flex tw-flex-col tw-space-y-2 tw-px-6 tw-py-3'>
					<div className='tw-flex tw-justify-between'>
						<div className='tw-flex tw-items-center tw-space-x-6'>
							<p className='tw-text-h3 tw-text-[#B95B00]'>{t('dashboard.common.title')}</p>
						</div>
					</div>
				</section>
			</div>
		</>
	)
}

export default DashboardPage
