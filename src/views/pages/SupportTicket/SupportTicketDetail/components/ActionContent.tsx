import React from 'react'
import { X } from 'react-feather'
import { useTranslation } from 'react-i18next'

interface ActionContentProps {
	onClick: () => void
}

const ActionContent: React.FC<ActionContentProps> = ({ onClick }) => {
	const { t } = useTranslation()
	return (
		<div
			className='tw-flex tw-w-full tw-cursor-pointer tw-items-center tw-gap-[3px] tw-px-2.5 tw-py-2 tw-text-lg tw-text-positive-normal'
			onClick={onClick}
		>
			<X size={14} />
			<p>{t('ticket.ticket_detail.tab_left.close_ticket_as_not_planned')}</p>
		</div>
	)
}

export default ActionContent
