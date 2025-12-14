import { TLocalizedArticle } from '@/models'
import { FC } from 'react'

interface ArticleTagsProps {
	tags: TLocalizedArticle['tags']
}

const ArticleTags: FC<ArticleTagsProps> = ({ tags }) => {
	return (
		<div className='tw-flex tw-flex-wrap tw-gap-x-4 tw-gap-y-2'>
			{tags.map(tag => {
				return (
					<span
						key={tag.id}
						className='tw-rounded-[3px] tw-bg-warning-base tw-px-[6px] tw-py-[3px] tw-text-base tw-text-white'
					>
						{tag.name}
					</span>
				)
			})}
		</div>
	)
}

export default ArticleTags
