import InputPhone from '@standage-jp/digitrad-ui/Atoms/InputPhone'
import React from 'react'
import { Controller, FieldValues, Path, useController } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FieldProps } from './type'
import { CountryData } from 'react-phone-input-2'
import { DEFAULT_TEL_AREA_CODE } from '@/utilities'
interface IPhoneFieldProps<T extends FieldValues> extends React.ComponentProps<'div'>, FieldProps<T> {
	isAreaCode?: boolean
}

export const PhoneField = <T extends FieldValues>(props: IPhoneFieldProps<T>) => {
	const { name, control, label, isRequired, isAreaCode, ...atr } = props
	const { t } = useTranslation()

	// Case special for telAreaCode
	const { field: tel } = useController({ name: 'tel' as Path<T>, control })
	const { field: telAreaCode } = useController({ name: 'telAreaCode' as Path<T>, control })
	const handleTelAreaCode = (dialCode: string, value: string) => {
		if (!isAreaCode) return false
		telAreaCode.onChange(dialCode)
		tel.onChange(value.slice(dialCode.length))
	}

	return (
		<Controller
			control={control}
			name={name}
			render={({ field: { onChange }, fieldState: { invalid, error } }) => {
				return (
					<div className='tw-mb-7 tw-mt-4 tw-w-full' {...atr}>
						{label && (
							<label className='tw-mb-0 tw-text-base tw-text-positive-strong'>
								{t(label)}
								{isRequired ? <span className='tw-text-danger-strong1'>*</span> : ''}
							</label>
						)}

						<InputPhone
							inputClass='!tw-w-full !tw-pl-16 !tw-h-[2.375rem]'
							value={(telAreaCode?.value?.toString() || DEFAULT_TEL_AREA_CODE.code) + tel.value}
							onChange={(value: string, data: CountryData) => {
								onChange(value)
								handleTelAreaCode(data.dialCode, value)
							}}
							enableSearch={true}
							country={DEFAULT_TEL_AREA_CODE.country}
							isValid={!invalid}
							countryCodeEditable={false}
							inputProps={{
								name
							}}
						/>
						<div className='tw-block tw-text-base tw-text-danger-strong2 '>{error?.message}</div>
					</div>
				)
			}}
		/>
	)
}
