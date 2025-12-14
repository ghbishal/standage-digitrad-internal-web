import { TCompanyDetail } from '@/models'
import { PATH } from '@/router/path'
import { ChevronRight } from 'react-feather'
import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

type TabProps = {
	activeTab: string
	toggleTab: (t: string) => void
	isCompanySetting: boolean
	company?: TCompanyDetail
}

const Tabs = ({
	activeTab,
	toggleTab,
	isCompanySetting = false,
	company,
	...otherProps
}: TabProps & JSX.IntrinsicElements['ul']) => {
	const { t } = useTranslation()
	return (
		<ul className='tw-w-full' {...otherProps}>
			{!isCompanySetting ? (
				<>
					<li>
						<div
							className={`tw-flex tw-items-center tw-justify-between tw-py-3 tw-pl-6 tw-pr-3 ${
								activeTab === '1'
									? 'tw-bg-primary-base/20 tw-text-positive-strong'
									: 'tw-cursor-pointer tw-text-positive-normal'
							}`}
							onClick={() => toggleTab('1')}
						>
							<p className='tw-text-lg'>{t('users.basic_setting.title')}</p>
							{activeTab === '1' && <ChevronRight size={18} className='tw-text-primary-strong2' />}
						</div>
					</li>

					<li>
						<div
							className={`tw-flex tw-items-center tw-justify-between tw-py-3 tw-pl-6 tw-pr-3 ${
								activeTab === '2'
									? 'tw-bg-primary-base/20 tw-text-positive-strong'
									: 'tw-cursor-pointer tw-text-positive-normal'
							}`}
							onClick={() => toggleTab('2')}
						>
							<p className='tw-text-lg'>{t('users.company_setting.title')}</p>
							{activeTab === '2' && <ChevronRight size={18} className='tw-text-primary-strong2' />}
						</div>
					</li>
					<li>
						<div
							className={`tw-flex tw-items-center tw-justify-between tw-py-3 tw-pl-6 tw-pr-3 ${
								activeTab === '3'
									? 'tw-bg-primary-base/20 tw-text-positive-strong'
									: 'tw-cursor-pointer tw-text-positive-normal'
							}`}
							onClick={() => toggleTab('3')}
						>
							<p className='tw-text-lg'>{t('role.common.title')}</p>
							{activeTab === '3' && <ChevronRight size={18} className='tw-text-primary-strong2' />}
						</div>
					</li>
				</>
			) : (
				<>
					<li>
						<div
							className={`tw-flex tw-items-center tw-justify-between tw-py-3 tw-pl-6 tw-pr-3 ${
								activeTab === '1'
									? 'tw-bg-primary-base/20 tw-text-positive-strong'
									: 'tw-cursor-pointer tw-text-positive-normal'
							}`}
							onClick={() => toggleTab('1')}
						>
							<p className='tw-text-lg'>{t('companies.general_info.title')}</p>
							{activeTab === '1' && <ChevronRight size={18} className='tw-text-primary-strong2' />}
						</div>
					</li>
					<li>
						<div
							className={`tw-flex tw-items-center tw-justify-between tw-py-3 tw-pl-6 tw-pr-3 ${
								activeTab === '2'
									? 'tw-bg-primary-base/20 tw-text-positive-strong'
									: 'tw-cursor-pointer tw-text-positive-normal'
							}`}
							onClick={() => toggleTab('2')}
						>
							<p className='tw-text-lg'>{t('companies.company_details.title')}</p>
							{activeTab === '2' && <ChevronRight size={18} className='tw-text-primary-strong2' />}
						</div>
					</li>
					<li>
						<div
							className={`tw-flex tw-items-center tw-justify-between tw-py-3 tw-pl-6 tw-pr-3 ${
								activeTab === '3'
									? 'tw-bg-primary-base/20 tw-text-positive-strong'
									: 'tw-cursor-pointer tw-text-positive-normal'
							}`}
							onClick={() => toggleTab('3')}
						>
							<p className='tw-text-lg'>{t('role.common.title')}</p>
							{activeTab === '3' && <ChevronRight size={18} className='tw-text-primary-strong2' />}
						</div>
					</li>
					<li>
						<div
							className={`tw-flex tw-items-center tw-justify-between tw-py-3 tw-pl-6 tw-pr-3 ${
								activeTab === '4'
									? 'tw-bg-primary-base/20 tw-text-positive-strong'
									: 'tw-cursor-pointer tw-text-positive-normal'
							}`}
							onClick={() => toggleTab('4')}
						>
							<p className='tw-text-lg'>{t('companies.forwarding.title')}</p>
							{activeTab === '4' && <ChevronRight size={18} className='tw-text-primary-strong2' />}
						</div>
					</li>
					<li>
						<hr className='tw-border-trans-muted' />
					</li>
					<li>
						<NavLink
							to={`${PATH.USER}${company ? `?orgUnitSid=${company.sid}` : ''}`}
							className='tw-flex tw-items-center tw-justify-between tw-py-3 tw-pl-6 tw-pr-3 tw-text-positive-normal'
						>
							<p className='tw-text-lg'>{t('users.common.user_list')}</p>
							{activeTab === '5' && <ChevronRight size={18} className='tw-text-primary-strong2' />}
						</NavLink>
					</li>
					<li>
						<div
							className={`tw-flex tw-items-center tw-justify-between tw-py-3 tw-pl-6 tw-pr-3 ${
								activeTab === '6'
									? 'tw-bg-primary-base/20 tw-text-positive-strong'
									: 'tw-cursor-pointer tw-text-positive-normal'
							}`}
							onClick={() => toggleTab('6')}
						>
							<p className='tw-text-lg'>{t('companies.bank_account.title')}</p>
							{activeTab === '6' && <ChevronRight size={18} className='tw-text-primary-strong2' />}
						</div>
					</li>
				</>
			)}
		</ul>
	)
}
export default Tabs
