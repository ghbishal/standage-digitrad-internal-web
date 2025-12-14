import { ISelectValue } from '@standage-jp/digitrad-ui'
import InputWrapper from '@standage-jp/digitrad-ui/Atoms/InputWrapper'
import Select from '@standage-jp/digitrad-ui/Molecules/Select'
import { TSelectProps } from '@standage-jp/digitrad-ui/Molecules/Select/types'
import { useMemo } from 'react'
import { FieldValues, FieldPath, Control, useController } from 'react-hook-form'

/**
 * Field Form using Select from Digitrad UI
 */
interface SelectFieldV2Props<
	TFormValues extends FieldValues = FieldValues,
	TPath extends FieldPath<TFormValues> = FieldPath<TFormValues>
> extends TSelectProps {
	control: Control<TFormValues>
	name: TPath
	label?: string
	isRequired?: boolean
}

export const SelectFieldV2 = <TFormValues extends FieldValues, TPath extends FieldPath<TFormValues>>({
	control,
	name,
	label,
	isRequired = false,
	status,
	...props
}: SelectFieldV2Props<TFormValues, TPath>) => {
	const {
		field: { onChange: onChangeFieldValue, value },
		fieldState: { error }
	} = useController({
		control,
		name
	})

	const fieldStatus = useMemo(() => {
		if (status) return status
		return error?.message ? 'danger' : 'normal'
	}, [error, status])

	const handleOnChange = (option?: ISelectValue) => {
		onChangeFieldValue(option)
	}

	return (
		<InputWrapper label={label} error={error?.message} isRequired={isRequired}>
			<Select value={value} onOptionSelected={handleOnChange} status={fieldStatus} {...props} />
		</InputWrapper>
	)
}
