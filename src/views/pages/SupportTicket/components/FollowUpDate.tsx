import React from 'react'

import { calculateOverdueAndGetText, DEFAULT_EMPTY_STRING, shouldShowOverdue } from '@/utilities'
import Tooltip from '@standage-jp/digitrad-ui/Atoms/Tooltip'
import { Bookmark, Edit } from 'react-feather'
import dayjs from 'dayjs'
import AlertTriangleIconSvg from '@/assets/icon/alert-triangle.svg'

interface FollowUpDateProps {
	followUpDate?: string | null
	memo?: string | null
}

const MemoTooltip = React.memo(({ memo }: { memo?: string | null }) => {
	if (!memo) return null
	return (
		<Tooltip
			disabled={false}
			content={
				<div className='tw-line-clamp-3 tw-max-w-[500px] tw-overflow-hidden tw-text-ellipsis tw-whitespace-pre-line tw-break-words'>
					{memo}
				</div>
			}
		>
			<Edit size={13} className='tw-cursor-pointer tw-text-positive-weak hover:tw-text-positive-normal' />
		</Tooltip>
	)
})

export const FollowUpDate: React.FC<FollowUpDateProps> = ({ followUpDate, memo }) => {
	if (!followUpDate || !dayjs(followUpDate).isValid()) {
		return <div>{DEFAULT_EMPTY_STRING}</div>
	}

	const isOverdued = shouldShowOverdue(followUpDate)

	return !isOverdued ? (
		<div className='tw-flex tw-flex-row tw-items-center'>
			<Bookmark size={24} className='tw-fill-primary-base tw-text-primary-base' />
			<h3 className='tw-px-2 tw-text-[13px] tw-text-positive-normal'>{followUpDate}</h3>
			<MemoTooltip memo={memo} />
		</div>
	) : (
		<div className='tw-flex tw-flex-row tw-items-center'>
			<img src={AlertTriangleIconSvg} alt='alert icon' className='tw-h-full tw-w-[25px]' />
			<h3 className='tw-px-2 tw-text-[13px] tw-text-positive-normal'>
				{calculateOverdueAndGetText(followUpDate || '')}
			</h3>
			<MemoTooltip memo={memo} />
		</div>
	)
}
