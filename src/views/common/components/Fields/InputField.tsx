import TextField from '@standage-jp/digitrad-ui/Atoms/TextField'
import React from 'react'
import { Controller, FieldValues } from 'react-hook-form'
import { FieldProps } from './type'

interface IInputFieldProps<T extends FieldValues> extends React.ComponentProps<'div'>, FieldProps<T> {
	isLoading?: boolean
	validIcon?: 'warning' | 'invalid' | 'info'
	type?:
		| 'number'
		| 'search'
		| 'textarea'
		| 'time'
		| 'text'
		| 'tel'
		| 'email'
		| 'password'
		| 'url'
		| 'date'
		| 'datetime-local'
		| 'month'
		| 'week'
	toolTip?: React.ReactNode
	inputClassName?: string
}

export const InputField = <T extends FieldValues>(props: IInputFieldProps<T>) => {
	const { name, control, label, type, placeholder, isRequired, isLoading, validIcon, toolTip, inputClassName, ...atr } =
		props
	return (
		<Controller
			control={control}
			name={name}
			render={({ field: { onChange, value, ref }, fieldState: { invalid, error } }) => (
				<div {...atr}>
					<TextField
						isRequired={isRequired}
						placeholder={placeholder}
						label={label}
						type={type}
						invalid={invalid}
						ref={ref}
						value={value}
						isLoading={isLoading}
						onChange={onChange}
						validIcon={validIcon}
						toolTip={toolTip}
						className={inputClassName}
					/>
					{error && <div className='tw-my-1.5 tw-text-base tw-text-danger-strong2'>{error.message}</div>}
				</div>
			)}
		/>
	)
}
