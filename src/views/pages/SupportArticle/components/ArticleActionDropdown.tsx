import { useGetArticleSupportedLanguages, useGetLanguages } from '@/api'
import { TGetArticleByIdResponseContent } from '@/models'
import { PATH } from '@/router/path'
import Dropdown from '@standage-jp/digitrad-ui/Atoms/Dropdown'
import Spinner from '@standage-jp/digitrad-ui/Atoms/Spinner'
import { useMemo, useState } from 'react'
import { MoreVertical } from 'react-feather'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

export interface ArticleActionDropdownProps {
	articleData?: TGetArticleByIdResponseContent
}

const ArticleActionDropdown = ({ articleData }: ArticleActionDropdownProps) => {
	const { t } = useTranslation()
	const [isOpen, setIsOpen] = useState(false)

	const { data: languages } = useGetLanguages()
	const { data: supportedLanguages, isLoading } = useGetArticleSupportedLanguages(articleData?.article.sid ?? '', {
		enabled: isOpen
	})

	const DropdownMenu = useMemo(() => {
		if (isLoading || !supportedLanguages) return () => <></>
		return () => (
			<div className='tw-flex tw-w-40 tw-flex-col tw-rounded-md tw-bg-negative-strong tw-py-1 tw-shadow-dropdown'>
				{languages?.map(language => {
					if (articleData?.langId === language.id) return null
					const isSupported = supportedLanguages.includes(language.id)
					return (
						<Link
							onClick={e => {
								e.stopPropagation()
							}}
							to={`${PATH.ARTICLE}/${articleData?.article.sid}/${isSupported ? 'edit' : 'add'}/${language.id}`}
							key={language.id}
							className='tw-px-4 tw-py-2 tw-text-left tw-text-base tw-font-normal tw-text-positive-normal hover:tw-bg-option-hover'
						>
							{isSupported ? t(`article.list.switch_${language.iso}`) : t(`article.list.add_${language.iso}`)}
						</Link>
					)
				})}
			</div>
		)
	}, [articleData, isLoading, languages, supportedLanguages, t])

	const DropdownToggle = useMemo(() => {
		return () => (
			<span className='tw-flex tw-size-6 tw-items-center tw-justify-center tw-rounded-full hover:tw-bg-option-hover'>
				{isLoading ? (
					<Spinner type='feather' className='tw-stroke-primary-base' size='sm' />
				) : (
					<MoreVertical size={16} />
				)}
			</span>
		)
	}, [isLoading])

	return (
		<Dropdown
			open={isOpen}
			toggle={open => setIsOpen(open)}
			dropdownMenu={DropdownMenu}
			dropdownToggle={DropdownToggle}
		/>
	)
}

export default ArticleActionDropdown
