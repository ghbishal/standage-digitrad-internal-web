import { Fragment } from 'react'
import classNames from 'classnames'
import { Link } from 'react-router-dom'
import {
	Breadcrumb,
	BreadcrumbList,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbSeparator
} from '@standage-jp/digitrad-ui/shadcnUI/breadcrumb'
import { ChevronRight } from 'react-feather'
import { useTranslation } from 'react-i18next'

type BreadCrumbItem = {
	title: string
	to: string
	isActive?: boolean
}

type PageBreadcrumbProps = {
	breadcrumbs: BreadCrumbItem[]
	maxEndItem?: number
	maxStartItem?: number
}

export const PageBreadcrumb = ({ breadcrumbs }: PageBreadcrumbProps) => {
	const { t } = useTranslation()

	if (!breadcrumbs.length) {
		return null
	}

	return (
		<Breadcrumb className='tw-mb-6'>
			<BreadcrumbList>
				{breadcrumbs.map(({ title, to, isActive }, index) => (
					<Fragment key={index}>
						{!!index && (
							<BreadcrumbSeparator>
								<ChevronRight size={16} className='tw-text-positive-normal' />
							</BreadcrumbSeparator>
						)}
						<BreadcrumbItem key={index}>
							<BreadcrumbLink asChild>
								<Link
									className={classNames('tw-text-base', {
										'tw-cursor-default tw-text-primary-strong2': isActive,
										'tw-text-positive-normal': !isActive
									})}
									to={to}
								>
									{t(title)}
								</Link>
							</BreadcrumbLink>
						</BreadcrumbItem>
					</Fragment>
				))}
			</BreadcrumbList>
		</Breadcrumb>
	)
}
