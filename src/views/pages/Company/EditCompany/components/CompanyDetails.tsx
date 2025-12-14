import { yupResolver } from '@hookform/resolvers/yup'
import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import SettingFormField from '../../../../common/components/SettingFormField'
import SettingFormProvider from '../../../../common/components/SettingFormProvider'
import SettingHeader from '../../../../common/components/SettingHeader'
import { useGetIndustriesAndSizes } from '../../AddCompany/hooks/useGetIndustriesAndSizesTransform'
import { EditDetailCompanyFormValues, schemaEditDetailCompany } from '../schema'
import { InputField, SelectField, SingleValue } from '@/views/common/components/Fields'
import classNames from 'classnames'
import { Check, X } from 'react-feather'
import { useEditCompany } from '@/api'
import Spinner from '@standage-jp/digitrad-ui/Atoms/Spinner'
import { DEFAULT_EMPTY_STRING } from '@/utilities'
import { TCompanyDetail } from '@/models'
import { FormShell } from '@standage-jp/digitrad-ui/Feature/FormShell'
import { useQueryClient } from '@tanstack/react-query'
import FormLockingOverlay from '@/views/common/components/FormLockingOverlay'

interface CompanyDetailProps {
	company: TCompanyDetail
}

const CompanyDetail = ({ company }: CompanyDetailProps) => {
	const queryClient = useQueryClient()
	const [isOpenEdit, setIsOpenEdit] = useState<boolean>(false)
	const [isLocking, setIsLocking] = useState<boolean>(false)
	const [isReleaseConfirm, setIsReleaseConfirm] = useState<boolean>(false)
	const { i18n, t } = useTranslation()
	const { industry, size, capitalization, corporateNum, sid, qualifiedInvoiceNumJp } = company || {}
	const { industries, sizes } = useGetIndustriesAndSizes()
	const { mutateAsync, isPending } = useEditCompany(sid)

	const allowUpdateQualifiedInvoiceNumJp = () => {
		return company.country === 'JP'
	}

	const defaultValues = useMemo(() => {
		let defaultValuesDf: EditDetailCompanyFormValues = {
			sizeId: Number(sizes.find(({ value }) => value === size?.id)?.value),
			industryId: Number(industries.find(({ value }) => value === industry?.id)?.value),
			capitalization: capitalization || '',
			corporateNum: corporateNum || ''
		}

		if (allowUpdateQualifiedInvoiceNumJp()) {
			defaultValuesDf = { qualifiedInvoiceNumJp: qualifiedInvoiceNumJp || '', ...defaultValuesDf }
		}

		return defaultValuesDf
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [JSON.stringify(company), industries, sizes])

	const methods = useForm({
		defaultValues,
		resolver: yupResolver(schemaEditDetailCompany)
	})
	const { control, reset } = methods

	const onSubmitHandler = async (value: EditDetailCompanyFormValues) => {
		try {
			await mutateAsync(value)
			setIsOpenEdit(false)
			reset(value)

			// navigate(PATH.COMPANY)
		} catch (error) {
			console.error(error)
		}
	}

	useEffect(() => {
		reset(defaultValues)
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [JSON.stringify(defaultValues)])

	return (
		<div className='tw-flex tw-flex-col tw-gap-4 tw-px-6 tw-py-4'>
			<div className='tw-relative tw-flex tw-flex-col tw-gap-4'>
				<SettingHeader title={t('companies.company_details.title')} hint={t('companies.company_details.desc')} />
				<FormShell
					form={methods}
					onSubmit={onSubmitHandler}
					draftTopic={isOpenEdit ? `internal/company/${company.sid}/company-details` : undefined}
					isReleaseConfirm={isReleaseConfirm}
					onChangeReleaseConfirm={releasing => setIsReleaseConfirm(releasing)}
					onLockingChange={isLocking => setIsLocking(isLocking)}
					onDeleteDraft={() => {
						queryClient.invalidateQueries({ queryKey: ['searchCompanies'] })
					}}
				>
					<SettingFormProvider isOpenEdit={isOpenEdit} setIsOpenEdit={setIsOpenEdit}>
						<SettingFormField
							label={t('companies.company_details.industry')}
							value={
								industries.find(({ value }) => value === defaultValues?.industryId)?.label ||
								(industry?.localNames ? industry.localNames[i18n.language]['content'] : false) ||
								DEFAULT_EMPTY_STRING
							}
						>
							<SelectField
								formatOptionLabel={SingleValue}
								options={industries}
								className='tw-flex-1'
								control={control}
								name='industryId'
								placeholder={t('common.placeholder_select')}
							/>
						</SettingFormField>
						<SettingFormField
							label={t('companies.company_details.size')}
							value={
								sizes.find(({ value }) => value === defaultValues?.sizeId)?.label ||
								(size?.localNames ? size.localNames[i18n.language]['content'] : false) ||
								DEFAULT_EMPTY_STRING
							}
						>
							<SelectField
								formatOptionLabel={SingleValue}
								options={sizes}
								className='tw-flex-1'
								control={control}
								name='sizeId'
								placeholder={t('common.placeholder_select')}
							/>
						</SettingFormField>
						<SettingFormField
							label={t('companies.company_details.company_capitalization')}
							value={capitalization || DEFAULT_EMPTY_STRING}
						>
							<InputField isRequired className='tw-flex-1' control={control} name='capitalization' />
						</SettingFormField>
						<SettingFormField
							label={t('companies.company_details.corporate_number')}
							value={corporateNum || DEFAULT_EMPTY_STRING}
						>
							<InputField isRequired className='tw-flex-1' control={control} name='corporateNum' />
						</SettingFormField>
						{allowUpdateQualifiedInvoiceNumJp() && (
							<fieldset className='tw-w-full'>
								<legend className='tw-w-full tw-flex-[0_0_8rem] tw-bg-[#E4E6E9] tw-px-4 tw-py-2 tw-text-base tw-text-positive-strong'>
									<i>{t('companies.company_details.japan_specific')}</i>
								</legend>
								<SettingFormField
									label={t('companies.company_details.qualified_invoice_issuer_number')}
									value={qualifiedInvoiceNumJp || DEFAULT_EMPTY_STRING}
									className={classNames({ 'tw-bg-primary-base/5': isOpenEdit })}
								>
									<InputField isRequired className='tw-flex-1' control={control} name='qualifiedInvoiceNumJp' />
								</SettingFormField>
							</fieldset>
						)}
					</SettingFormProvider>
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
						<button onClick={() => setIsOpenEdit(false)} type='button'>
							<X className='tw-cursor-pointer tw-text-positive-weak tw-ease-linear hover:tw-text-danger-strong1' />
						</button>
					</div>
				</FormShell>
				{isLocking && <FormLockingOverlay onClickRequestEdit={() => setIsReleaseConfirm(true)} />}
			</div>
		</div>
	)
}
export default CompanyDetail
