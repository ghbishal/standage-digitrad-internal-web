import { useEditFwdCompany, useGetFwdCompany } from '@/api'
import { ScrollArea, ScrollBar } from '@standage-jp/digitrad-ui/shadcnUI/scroll-area'
import Spinner from '@standage-jp/digitrad-ui/Atoms/Spinner'
import classNames from 'classnames'
import { useEffect, useMemo, useState } from 'react'
import { Check, X } from 'react-feather'
import { useTranslation } from 'react-i18next'
import SettingFormField from '../../../../common/components/SettingFormField'
import SettingFormProvider from '../../../../common/components/SettingFormProvider'
import SettingHeader from '../../../../common/components/SettingHeader'
import { useForm } from 'react-hook-form'
import { SwitchField } from '@/views/common/components/Fields/SwitchField'
import { SelectField, SingleValue } from '@/views/common/components/Fields'
import { useGetInsuranceTypes } from '../../EditCompany/hooks/useGetInsuranceTypesTransform'
import { useQueryClient } from '@tanstack/react-query'

import Skeleton from 'react-loading-skeleton'
import { TCompanyDetail } from '@/models'
import { INSURANCE_TYPE_ENUM } from '@/utilities'
import { FormShell } from '@standage-jp/digitrad-ui/Feature/FormShell'
import FormLockingOverlay from '@/views/common/components/FormLockingOverlay'

interface IDTGForwardingProps {
	company: TCompanyDetail
}

interface formValues {
	showInDigitrad: boolean
	insuranceType: string | null
}

const DTGForwarding = ({ company }: IDTGForwardingProps) => {
	const { t } = useTranslation()
	const queryClient = useQueryClient()
	const [isOpenEdit, setIsOpenEdit] = useState<boolean>(false)
	const [isLocking, setIsLocking] = useState<boolean>(false)
	const [isReleaseConfirm, setIsReleaseConfirm] = useState<boolean>(false)
	const { data: fwdCompany, isLoading: isLoadingFwd } = useGetFwdCompany(company.uuid)
	const { insuranceTypes } = useGetInsuranceTypes()
	const { mutateAsync, isPending } = useEditFwdCompany(company.uuid)
	const defaultValues: formValues = useMemo(
		() => ({
			showInDigitrad: fwdCompany?.showInDigitrad || false,
			insuranceType: fwdCompany?.insuranceType || ''
		}),
		[fwdCompany]
	)

	const methods = useForm({
		defaultValues
	})
	const { control, reset } = methods

	const onSubmitHandler = async (value: formValues) => {
		// Reset to null before PUT to update (require)
		if (value.insuranceType === '') {
			value.insuranceType = null
		}

		try {
			await mutateAsync({ ...value, insuranceType: value.insuranceType as INSURANCE_TYPE_ENUM.TOKYO_KAIJOU })
			setIsOpenEdit(false)
			reset(value)
		} catch (error) {
			console.error(error)
		} finally {
			setIsOpenEdit(false)
		}
	}

	const onCloseHandler = () => {
		setIsOpenEdit(false)
		reset(defaultValues)
	}

	useEffect(() => {
		reset(defaultValues)
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [JSON.stringify(defaultValues)])

	return (
		<ScrollArea className='tw-flex tw-h-full tw-flex-col tw-gap-4 tw-px-6 tw-py-4'>
			<div className='tw-relative tw-flex tw-flex-col tw-gap-4'>
				<SettingHeader title={t('companies.forwarding.title')} hint={t('companies.forwarding.desc')} />
				<FormShell
					form={methods}
					onSubmit={onSubmitHandler}
					draftTopic={isOpenEdit ? `internal/company/${company.sid}/forwarding` : undefined}
					isReleaseConfirm={isReleaseConfirm}
					onChangeReleaseConfirm={releasing => setIsReleaseConfirm(releasing)}
					onLockingChange={isLocking => setIsLocking(isLocking)}
					onDeleteDraft={() => {
						queryClient.invalidateQueries({ queryKey: ['fwdCompany'] })
					}}
				>
					{isLoadingFwd && <Skeleton height={35} containerClassName='tw-w-full' />}
					{!isLoadingFwd && (
						<SettingFormProvider isOpenEdit={isOpenEdit} setIsOpenEdit={setIsOpenEdit}>
							<SettingFormField
								label={t('companies.forwarding.publicly_shown')}
								value={fwdCompany?.showInDigitrad ? 'ON' : 'OFF'}
							>
								<SwitchField isRequired className='tw-flex-1' control={control} name='showInDigitrad' />
							</SettingFormField>
							<SettingFormField
								label={t('companies.forwarding.insurance_type')}
								value={insuranceTypes.find(({ value }) => value === defaultValues?.insuranceType)?.label || '--'}
							>
								<SelectField
									formatOptionLabel={SingleValue}
									options={insuranceTypes}
									className='tw-flex-1'
									control={control}
									name='insuranceType'
								/>
							</SettingFormField>
						</SettingFormProvider>
					)}
					<div
						className={classNames('tw-flex tw-w-full tw-justify-end tw-gap-4 tw-px-4', { 'tw-hidden': !isOpenEdit })}
					>
						<button disabled={isPending} type='submit'>
							{isPending ? (
								<Spinner color='#f8951d' type='border' size='sm' />
							) : (
								<Check className='tw-cursor-pointer tw-text-positive-weak tw-ease-linear hover:tw-text-success-strong1' />
							)}
						</button>

						<button onClick={() => onCloseHandler()} type='button'>
							<X className='tw-cursor-pointer tw-text-positive-weak tw-ease-linear hover:tw-text-danger-strong1' />
						</button>
					</div>
				</FormShell>
				{isLocking && <FormLockingOverlay onClickRequestEdit={() => setIsReleaseConfirm(true)} />}
			</div>
			<ScrollBar orientation='vertical' />
		</ScrollArea>
	)
}

export default DTGForwarding
