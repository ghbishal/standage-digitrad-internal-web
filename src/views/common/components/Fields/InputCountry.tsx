import { ReactElement } from 'react'
import CountryPicker from '@standage-jp/digitrad-ui/Molecules/CountryPicker'
import { FieldValues, useController, Path, Control } from 'react-hook-form'
import { IBaseSelectOption, ISelectValue } from '@standage-jp/digitrad-ui'
import { FormItem } from '@standage-jp/digitrad-ui/Form/Atoms/FormItem'

import { FieldProps } from './type'

export interface InputFieldProps<TFormValues extends FieldValues> extends FieldProps<TFormValues> {
	/**
	 * The control object from react-hook-form.
	 */
	control: Control<TFormValues>

	/**
	 * The name of the field.
	 */
	name: Path<TFormValues>

	/**
	 * The options for the country select input.
	 * This should be an array of objects with `value` and `label` properties.
	 */
	options?: { iso2CharCode: string; label: string }[]

	/**
	 * The label for the input field.
	 */
	label?: string

	/**
	 * The node to be used as the label for the input field.
	 */
	labelNode?: string | ReactElement

	/**
	 * Whether the input field is required.
	 */
	isRequired?: boolean

	/**
	 * className for the field item
	 */
	className?: string

	/**
	 * Callback function to handle input changes.
	 */
	onInputChange?: (value: string) => void

	/**
	 * Additional props to pass to the CountryPicker component.
	 */
	availableCountries?: string[]
}

export const InputCountry = <TFormValues extends FieldValues>({
	control,
	name,
	label,
	labelNode,
	isRequired,
	className,
	onInputChange,
	...props
}: InputFieldProps<TFormValues>) => {
	const {
		field: { onChange, value },
		fieldState: { error }
	} = useController({
		control,
		name
	})

	const onChangeValue = (value: ISelectValue | undefined) => {
		const selectedValue = (value as IBaseSelectOption)?.value || ''
		onChange(String(selectedValue))
		onInputChange && onInputChange(String(selectedValue))
	}

	return (
		<FormItem
			className={className}
			error={error?.message}
			label={labelNode ? labelNode : label}
			isRequired={isRequired}
		>
			<CountryPicker defaultCountry={value} onChangeValue={onChangeValue} {...props} />
		</FormItem>
	)
}
