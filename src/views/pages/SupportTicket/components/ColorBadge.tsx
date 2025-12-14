import React from 'react'

import { DEFAULT_EMPTY_STRING, getColorClass } from '@/utilities'

interface ColoredBadgeProps {
	value?: number | undefined | null
	type: 'priority' | 'project' | 'ticketType'
	label?: string
}

export const ColoredBadge: React.FC<ColoredBadgeProps> = ({ value, type, label }) => {
	const colorClass = getColorClass(type, value)

	return (
		<span className={`tw-text-base ${type === 'priority' ? 'tw-font-bold' : ''} ${colorClass}`}>
			{label || DEFAULT_EMPTY_STRING}
		</span>
	)
}
