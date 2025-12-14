import { ISelectOption } from '@/models'
import { useMemo } from 'react'
import { INSURANCE_TYPE_ENUM } from '@/utilities'

export const useGetInsuranceTypes = (): {
	insuranceTypes: ISelectOption[]
} => {
	//insurance types
	const insuranceTypes = useMemo(() => {
		const options: ISelectOption[] = [{ value: '', label: '--' }]
		Object.values(INSURANCE_TYPE_ENUM).map(val =>
			options.push({
				value: val,
				label: val
			})
		)

		return options.map(obj => ({
			value: obj.value,
			label: obj.label
		}))
	}, [])

	return { insuranceTypes }
}
