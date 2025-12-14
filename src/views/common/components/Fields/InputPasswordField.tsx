import React from 'react'
import { Controller, FieldValues } from 'react-hook-form'
import { FieldProps } from './type'
import InputPassword from '@standage-jp/digitrad-ui/Atoms/InputPassword'

interface IInputPasswordFiledProps<T extends FieldValues> extends React.ComponentProps<'div'>, FieldProps<T> {}

export const InputPasswordFiled = <T extends FieldValues>(props: IInputPasswordFiledProps<T>) => {
	const { name, control, label, placeholder, isRequired, ...atr } = props
	return (
		<Controller
			control={control}
			name={name}
			render={({ field: { onChange, value, ref }, fieldState: { error } }) => (
				<div {...atr}>
					<InputPassword
						isRequired={isRequired}
						placeholder={placeholder}
						label={label}
						id={name}
						ref={ref}
						name={name}
						value={value}
						onChange={onChange}
					/>
					{error && <div className='tw-my-1.5 tw-text-base tw-text-danger-strong2'>{error.message}</div>}
				</div>
			)}
		/>
	)
}
