import React, { useEffect } from 'react'
import { TabsContent, Tabs, TabsList, TabsTrigger } from '@standage-jp/digitrad-ui/shadcnUI/tabs'
import classNames from 'classnames'

/**
 * !NOTE: Remember to move this outside if you intend to reuse it
 */
type TabComponent = {
	tab: React.ReactNode
	tabId: string
	component?: React.ReactNode
	isDisabled: boolean
	className?: string
}

type TabsContainerProps = {
	components?: TabComponent[]
	activeTab: string
	emitActiveTab?: (tabId: string) => void
	className?: string
	contentClass?: string
}

export const TabsContainer = (props: TabsContainerProps) => {
	const { components = [], activeTab: receivedActiveTab, emitActiveTab, className, contentClass } = props
	const [activeTab, setActiveTab] = React.useState<string>(receivedActiveTab)

	const handleTabChange = (tabId: string) => {
		setActiveTab(tabId)
		emitActiveTab?.(tabId)
	}

	useEffect(() => {
		if (receivedActiveTab) {
			setActiveTab(receivedActiveTab)
		}
	}, [receivedActiveTab])

	return (
		<Tabs className={classNames('tw-flex tw-flex-col', className)} value={activeTab} onValueChange={handleTabChange}>
			<TabsList className='tw-mb-3 tw-h-[56px] tw-w-full tw-justify-start tw-rounded-none tw-border-b tw-border-solid tw-border-trans-weak tw-p-0'>
				{components?.map(c => (
					<TabsTrigger
						className={classNames(
							'tw-relative tw-h-full tw-px-6 tw-text-lg',
							'after:tw-absolute after:tw-bottom-0 after:tw-left-0 after:tw-h-[4px] after:tw-w-0 after:tw-bg-primary-base after:tw-duration-300 after:tw-ease-in-out after:tw-content-[""] hover:after:!tw-w-full [&.active]:after:!tw-w-full',
							{
								'disabled tw-select-none tw-opacity-30 after:!tw-hidden': c.isDisabled,
								'active tw-text-primary-strong2': !c.isDisabled && activeTab === c.tabId,
								'tw-cursor-pointer tw-text-positive-weak hover:!tw-text-positive-strong':
									!c.isDisabled && activeTab !== c.tabId
							}
						)}
						key={c.tabId}
						value={c.tabId}
						disabled={c.isDisabled}
					>
						{c.tab}
					</TabsTrigger>
				))}
			</TabsList>
			{components.map(c => (
				<TabsContent
					className={classNames('tw-m-0', contentClass)}
					key={c.tabId}
					forceMount
					hidden={c.tabId !== activeTab}
					value={c.tabId}
				>
					{c.component}
				</TabsContent>
			))}
		</Tabs>
	)
}

TabsContainer.displayName = 'TabsContainer'
export default TabsContainer
