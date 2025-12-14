import { ISelectOption } from '@/models'
import classNames from 'classnames'
import { Check } from 'react-feather'
import { FormatOptionLabelMeta } from 'react-select'

export const SingleValue = (
	{ icon, label, value }: ISelectOption,
	{ context, selectValue }: FormatOptionLabelMeta<ISelectOption>
) => {
	return (
		<div className='tw-flex tw-h-full tw-w-full tw-items-center tw-justify-between'>
			<div className='tw-flex  tw-items-center tw-justify-between tw-gap-1'>
				{icon}
				<p className='estimates-option__text'>{label}</p>
			</div>
			<Check
				className={classNames({ 'tw-hidden': context !== 'menu' || value !== selectValue[0]?.value })}
				size={14}
				color={'rgba(185, 91, 0, 1)'}
			/>
		</div>
	)
}
