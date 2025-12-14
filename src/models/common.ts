import { ReactNode } from 'react'

export interface ISelectOption {
	iso?: string
	label: string
	value: number | string | boolean
	icon?: ReactNode
	readonly isFixed?: boolean
	readonly isDisabled?: boolean
}
