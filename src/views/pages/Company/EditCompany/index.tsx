import { PageBreadcrumb } from '@/views/layout/MainLayout/Breadcrumb'
import { TabsContent, TabsList, Tabs as TabsUI } from '@standage-jp/digitrad-ui/shadcnUI/tabs'
import { PATH } from '@/router/path'
import classNames from 'classnames'
import { FC, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Skeleton from 'react-loading-skeleton'
import { useParams } from 'react-router-dom'
import CompanyInfo from './components/CompanyDetails'
import DTGForwarding from './components/DTGForwarding'
import GeneralInfo from './components/GeneralInfo'
import Roles from './components/Roles'
import BankAccount from './components/BankAccount'
import SettingHeader from '../../../common/components/SettingHeader'
import Tabs from './components/Tabs'
import { useGetCompanyBySid } from './hooks'
import { DEFAULT_EMPTY_STRING } from '@/utilities'

const EditCompanyPage: FC = () => {
	const { t } = useTranslation()
	const [activeTab, setActiveTab] = useState<string>('1')
	const { companySid = '' } = useParams()

	const { data: company, isLoading } = useGetCompanyBySid(companySid, {
		includeCountryInfo: true,
		includeIndustryInfo: true,
		includeRoles: true,
		includeSizeInfo: true
	})
	const toggleTab = (tab: string) => {
		setActiveTab(tab)
	}

	return (
		<>
			<PageBreadcrumb
				breadcrumbs={[
					{
						title: t('companies.common.title'),
						to: `${PATH.COMPANY}`
					},
					{
						title: company && company?.companyName ? company?.companyName : DEFAULT_EMPTY_STRING,
						to: '#',
						isActive: true
					}
				]}
			/>
			<div className='tw-flex tw-h-full tw-items-stretch tw-justify-center'>
				{!company && isLoading && (
					<Skeleton containerClassName='tw-flex tw-w-full tw-animate-pulse tw-flex-row tw-rounded-md tw-bg-negative-strong tw-shadow-card' />
				)}
				<TabsUI
					className={classNames('tw-flex tw-w-full tw-flex-row tw-rounded-md tw-bg-negative-strong tw-shadow-card', {
						'tw-hidden': !company
					})}
					value={activeTab}
				>
					<div className='tw-flex tw-w-[25rem]  tw-flex-col tw-justify-between tw-border-r tw-border-solid tw-border-trans-muted'>
						<TabsList className='tw tw-flex tw-flex-col tw-justify-between tw-border-solid tw-border-trans-muted tw-p-0'>
							<SettingHeader className='tw-py-1' title={t('companies.common.company_settings')} hint='' />
							<Tabs activeTab={activeTab} toggleTab={toggleTab} isCompanySetting={true} company={company} />
						</TabsList>
					</div>
					<TabsContent className='tw-w-full' value='1'>
						<GeneralInfo company={company!} />
					</TabsContent>
					<TabsContent className='tw-w-full' value='2'>
						<CompanyInfo company={company!} />
					</TabsContent>
					<TabsContent className='tw-w-full' value='3'>
						<Roles company={company!} />
					</TabsContent>
					<TabsContent className='tw-w-full' value='4'>
						<DTGForwarding company={company!} />
					</TabsContent>
					<TabsContent className='tw-w-full' value='6'>
						<BankAccount company={company!} />
					</TabsContent>
				</TabsUI>
			</div>
		</>
	)
}
export default EditCompanyPage
