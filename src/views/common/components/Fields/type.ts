import { FieldValues, Control, Path } from 'react-hook-form'

export interface FieldProps<T extends FieldValues> {
	control: Control<T, object>
	name: Path<T>
	label?: string
	isRequired?: boolean
	isDisabled?: boolean
	placeholder?: string
}
