import { TGetLanguagesResponseContent } from '@/models/support'
import { ARTICLE_LANGUAGE_BACKGROUND_COLORS, DEFAULT_EMPTY_STRING } from '@/utilities'
import classNames from 'classnames'
import { FC } from 'react'

interface ArticleLanguageProps {
	lang?: TGetLanguagesResponseContent[0]
}

const ArticleLanguage: FC<ArticleLanguageProps> = ({ lang }) => {
	const bgColor = ARTICLE_LANGUAGE_BACKGROUND_COLORS[lang?.id as keyof typeof ARTICLE_LANGUAGE_BACKGROUND_COLORS]

	if (!lang) return DEFAULT_EMPTY_STRING
	return (
		<span
			className={classNames('tw-rounded-[3px] tw-px-[6px] tw-py-[3px] tw-text-base tw-text-negative-strong', {
				[bgColor]: bgColor
			})}
		>
			{lang.iso}
		</span>
	)
}

export default ArticleLanguage
