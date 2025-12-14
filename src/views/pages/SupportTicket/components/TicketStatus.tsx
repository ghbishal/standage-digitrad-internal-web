import { FC } from 'react'
import { DEFAULT_EMPTY_STRING } from '@/utilities'
import { ISelectOption } from '@/models'
import {
	STATUS_COLOR,
	STATUS_DISPLAY,
	STATUS_TYPE_ENUM
} from '@standage-jp/digitrad-ui/Atoms/StatusTransition/constants'
import classNames from 'classnames'

interface TicketStatusProps {
	statusData: ISelectOption
}

export const TicketStatus: FC<TicketStatusProps> = ({ statusData }) => {
	if (!statusData || typeof statusData.value !== 'number') return null

	const statusId: STATUS_TYPE_ENUM = statusData.value ?? STATUS_TYPE_ENUM.NEW
	const statusColor = STATUS_COLOR[STATUS_DISPLAY[statusId].color]

	return (
		<div className='tw-flex tw-grow tw-items-center tw-space-x-2 tw-whitespace-nowrap'>
			<span className={classNames('tw-h-8 tw-w-2', statusColor.bg)} />
			<span className={classNames('tw-text-base', statusColor.color)}>{statusData.label || DEFAULT_EMPTY_STRING}</span>
		</div>
	)
}
