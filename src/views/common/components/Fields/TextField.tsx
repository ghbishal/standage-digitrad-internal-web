import { ComponentProps, useCallback, useMemo } from 'react'
import { FormItem } from '@standage-jp/digitrad-ui/Form/Atoms/FormItem'
import { InputBox } from '@standage-jp/digitrad-ui/Form/Inputs/InputBox'
import { Control, FieldValues, Path, useController } from 'react-hook-form'

export interface TextFieldProps<TFormValues extends FieldValues>
	extends Omit<
		ComponentProps<typeof InputBox>,
		'value' | 'onChange' | 'onClear' | 'rows' | 'cols' | 'reSizeAble' | 'gapY' | 'isDisplayCharCount' | 'countText'
	> {
	/**
	 * The control object from react-hook-form.
	 */
	control: Control<TFormValues>
	/**
	 * The name of the field.
	 */
	name: Path<TFormValues>
	/**
	 * The label for the select field.
	 */
	label?: string
	/**
	 * Whether the select field is required.
	 */
	isRequired?: boolean
}

export const TextField = <TFormValues extends FieldValues>({
	control,
	name,
	label,
	isRequired,
	maxLength,
	isValid,
	...props
}: TextFieldProps<TFormValues>) => {
	const {
		// eslint-disable-next-line @typescript-eslint/no-unused-vars
		field: { onChange: onChangeFieldValue, value, ref, ...fieldProps },
		fieldState: { error }
	} = useController({
		control,
		name
	})

	const inputState = useMemo(() => {
		if (isValid !== undefined) return isValid
		if (error?.message) return false
		return undefined
	}, [error?.message, isValid])

	const handleOnChange = useCallback(
		(value: string | number) => {
			onChangeFieldValue(value)
		},
		[onChangeFieldValue]
	)

	return (
		<FormItem error={error?.message} label={label} htmlFor={name} isRequired={isRequired}>
			<InputBox
				value={value}
				onChange={handleOnChange}
				isDisplayCharCount={false}
				maxLength={maxLength}
				isValid={inputState}
				onClear={() => handleOnChange('')}
				{...props}
				{...fieldProps}
			/>
		</FormItem>
	)
}
