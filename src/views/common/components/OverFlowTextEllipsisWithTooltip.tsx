import { ReactNode, useMemo } from 'react'
import Tooltip from '@standage-jp/digitrad-ui/Atoms/Tooltip'
import { MarkdownView } from '@standage-jp/digitrad-ui/Form/MarkdownView'

export const OverFlowTextEllipsisWithTooltip = ({
	text,
	tooltipText,
	children,
	isMarkdown
}: {
	text: string
	tooltipText?: string
	children?: ReactNode
	isMarkdown?: boolean
}) => {
	const content = useMemo(() => {
		if (children) return <span>{children}</span>
		if (isMarkdown) {
			return (
				<span>
					<MarkdownView
						content={text}
						mode='chat'
						editorClassName='tw-text-ellipsis tw-overflow-hidden tw-line-clamp-3'
					/>
				</span>
			)
		}
		return <span className='tw-line-clamp-1 tw-break-all tw-text-base tw-text-positive-normal'>{text}</span>
	}, [children, isMarkdown, text])

	return (
		<Tooltip
			classname='tw-whitespace-pre-line'
			content={
				isMarkdown ? (
					<MarkdownView
						content={text}
						mode='chat'
						wrapperClassName='tw-max-w-80 tw-text-left'
						editorClassName='tw-text-white'
					/>
				) : (
					tooltipText ?? text
				)
			}
		>
			{content}
		</Tooltip>
	)
}
