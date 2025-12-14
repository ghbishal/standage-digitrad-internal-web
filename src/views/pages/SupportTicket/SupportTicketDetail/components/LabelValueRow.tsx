import React from 'react'

interface LabelValueRowProps {
	label: string
	value: string
	labelClassName?: string
	valueClassName?: string
}

/**
 * LabelValueRow Component
 * @description - Renders a label and value pair with custom styles.
 */
const LabelValueRow: React.FC<LabelValueRowProps> = ({
	label,
	value,
	labelClassName = 'tw-text-positive-normal tw-text-sm tw-font-bold',
	valueClassName = 'tw-text-primary-strong2 tw-text-[13px] tw-font-bold'
}) => {
	return (
		<div className='tw-flex tw-items-center tw-justify-between tw-border-b tw-border-solid tw-border-trans-muted tw-bg-[#B7BEC8] tw-bg-opacity-10 tw-px-6 tw-py-3'>
			<span className={labelClassName}>{label.toUpperCase()}</span>
			<span className={valueClassName}>{value.toUpperCase()}</span>
		</div>
	)
}

export default LabelValueRow
