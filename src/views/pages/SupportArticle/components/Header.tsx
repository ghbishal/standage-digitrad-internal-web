import { PATH } from '@/router/path'
import { Button } from '@standage-jp/digitrad-ui/Control/Buttons/Button'
import { FC } from 'react'
import { PlusCircle } from 'react-feather'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

const Header: FC = () => {
	const { t } = useTranslation()

	return (
		<section className='tw-flex tw-flex-col tw-space-y-2 tw-p-6'>
			<div className='tw-flex tw-items-center tw-justify-between'>
				<h3 className='tw-text-h3 tw-text-primary-strong2'>{t('article.list.title')}</h3>
				<Link to={`${PATH.ARTICLE}/add`}>
					<Button className='tw-flex tw-gap-1 tw-px-6 tw-py-1.5'>
						<span>{t('article.list.create')}</span>
						<PlusCircle size={12} />
					</Button>
				</Link>
			</div>
		</section>
	)
}

export default Header
