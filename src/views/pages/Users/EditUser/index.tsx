import { PATH } from '@/router/path'
import { TabsContent, TabsList, Tabs as TabsUI } from '@standage-jp/digitrad-ui/shadcnUI/tabs'
import classNames from 'classnames'
import { FC, useState } from 'react'
import { useParams } from 'react-router-dom'
import SettingHeader from '../../../common/components/SettingHeader'
import Tabs from '../../Company/EditCompany/components/Tabs'
import BasicSetting from './components/BasicSetting'
import Company from './components/Company'
import Roles from './components/Roles'
import { useGetUser } from './hooks/useGetUser'
import Skeleton from 'react-loading-skeleton'
import { PageBreadcrumb } from '@/views/layout/MainLayout/Breadcrumb'
import { DEFAULT_EMPTY_STRING } from '@/utilities'
import { useTranslation } from 'react-i18next'

const EditUserPage: FC = () => {
	const { t } = useTranslation()
	const { userSid } = useParams()
	const [activeTab, setActiveTab] = useState<string>('1')

	const { data: user, isLoading } = useGetUser(userSid!, {
		includeCompany: true,
		includeRoles: true,
		includeCountryInfo: true,
		includeLanguageInfo: true
	})

	const toggleTab = (tab: string) => {
		setActiveTab(tab)
	}
	if (!user) return null
	return (
		<>
			<PageBreadcrumb
				breadcrumbs={[
					{
						title: t('users.common.title'),
						to: `${PATH.USER}`
					},
					{
						title:
							user && (user?.firstName || user?.lastName)
								? `${user?.firstName} ${user?.lastName}`
								: DEFAULT_EMPTY_STRING,
						to: '#',
						isActive: true
					}
				]}
			/>
			<div className='tw-flex tw-h-full tw-items-stretch tw-justify-center'>
				{!user && isLoading && (
					<Skeleton containerClassName='tw-flex tw-w-full tw-animate-pulse tw-flex-row tw-rounded-md tw-bg-negative-strong tw-shadow-card' />
				)}
				<TabsUI
					className={classNames('tw-flex tw-w-full tw-flex-row tw-rounded-md tw-bg-negative-strong tw-shadow-card', {
						'tw-hidden': !user
					})}
					value={activeTab}
				>
					<div className='tw-flex tw-w-[25rem]  tw-flex-col tw-justify-between tw-border-r tw-border-solid tw-border-trans-muted'>
						<TabsList className='tw tw-flex tw-flex-col tw-justify-between tw-border-solid tw-border-trans-muted tw-p-0'>
							<SettingHeader className='tw-py-1' title={t('users.common.user_settings')} hint='' />
							<Tabs activeTab={activeTab} toggleTab={toggleTab} isCompanySetting={false} />
						</TabsList>
					</div>
					<TabsContent className='tw-w-full' value='1'>
						<BasicSetting user={user} />
					</TabsContent>
					<TabsContent className='tw-w-full' value='2'>
						<Company user={user} />
					</TabsContent>
					<TabsContent className='tw-w-full' value='3'>
						<Roles user={user} />
					</TabsContent>
				</TabsUI>
			</div>
		</>
	)
}
export default EditUserPage
