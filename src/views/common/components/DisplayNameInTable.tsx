import { FC, useMemo } from 'react'
import { Slash } from 'react-feather'
import { NavLink } from 'react-router-dom'
import { OverFlowTextEllipsisWithTooltip } from './OverFlowTextEllipsisWithTooltip'
import Tooltip from '@standage-jp/digitrad-ui/Atoms/Tooltip'
import { PATH } from '@/router/path'

interface IDisplayNameInTableProps {
	text: string
	isDisabled?: boolean
	tooltipText?: string
	orgUnitSid?: string
	hasLink?: boolean
}

export const DisplayNameInTable: FC<IDisplayNameInTableProps> = ({
	text,
	isDisabled,
	tooltipText,
	orgUnitSid,
	hasLink = false
}) => {
	const content = useMemo(() => {
		const contentRender =
			hasLink && orgUnitSid ? (
				<NavLink
					to={`${PATH.COMPANY}/${orgUnitSid}/edit`}
					onClick={e => e.stopPropagation()}
					className='tw-text-primary-strong2 hover:tw-underline'
				>
					{text}
				</NavLink>
			) : (
				text
			)

		if (!isDisabled) {
			return <span className='tw-line-clamp-1 tw-break-all tw-text-base tw-text-positive-normal'>{contentRender}</span>
		}

		return (
			<span className='tw-flex-2 tw-flex tw-items-center tw-gap-1'>
				<span className='tw-line-clamp-1 tw-break-all tw-text-base tw-text-positive-normal'>{contentRender}</span>
				<Tooltip disabled={false} content={'Disabled'}>
					<Slash className='tw-mr-5 tw-w-4 tw-min-w-[16px] tw-text-danger-strong1' size={14} width={14} height={14} />
				</Tooltip>
			</span>
		)
	}, [orgUnitSid, hasLink, isDisabled, text])

	return <OverFlowTextEllipsisWithTooltip text={text} tooltipText={tooltipText} children={content} />
}
