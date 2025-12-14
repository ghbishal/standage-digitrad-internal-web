import { ISelectOption } from '@/models'
import classNames from 'classnames'
import { Check } from 'react-feather'
import { FormatOptionLabelMeta } from 'react-select'

export const MultiValues = (
	{ icon, label, value }: ISelectOption,
	{ context, selectValue }: FormatOptionLabelMeta<ISelectOption>
) => {
	const isSelected = Array.isArray(selectValue)
		? selectValue.some(option => option.value === value)
		: selectValue[0]?.value === value

	return (
		<div className='tw-flex tw-h-full tw-w-full tw-items-center tw-justify-between'>
			<div className='tw-flex tw-items-center tw-justify-between tw-gap-1'>
				{icon}
				<label>{label}</label>
			</div>
			<Check
				className={classNames({ 'tw-hidden': context !== 'menu' || !isSelected })}
				size={14}
				color={'rgba(185, 91, 0, 1)'}
			/>
		</div>
	)
}
