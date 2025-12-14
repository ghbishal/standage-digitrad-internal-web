import { Switch } from '@standage-jp/digitrad-ui/shadcnUI/switch'
import React from 'react'
import { Controller, FieldValues } from 'react-hook-form'
import { FieldProps } from './type'

interface ISwitchFieldProps<T extends FieldValues> extends React.ComponentProps<'div'>, FieldProps<T> {}

export const SwitchField = <T extends FieldValues>(props: ISwitchFieldProps<T>) => {
	const { name, control, isDisabled, ...atr } = props

	return (
		<Controller
			control={control}
			name={name}
			render={({ field: { onChange, value, ref }, fieldState: { error } }) => (
				<div {...atr}>
					<Switch
						ref={ref}
						className=' tw-border-primary-base tw-bg-primary-base disabled:tw-opacity-25 data-[state=unchecked]:!tw-border-primary-base data-[state=unchecked]:tw-bg-primary-weak3 [&>span]:tw-bg-negative-strong'
						disabled={isDisabled}
						onCheckedChange={onChange}
						checked={value}
					/>
					{error && <div className='tw-my-1.5 tw-text-base tw-text-danger-strong2'>{error.message}</div>}
				</div>
			)}
		/>
	)
}
