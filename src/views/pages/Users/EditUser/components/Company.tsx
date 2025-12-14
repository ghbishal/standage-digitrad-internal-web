import { useEditUser, useSearchCompanies } from '@/api'
import { SelectField, SingleValue } from '@/views/common/components/Fields'
import CompanyLogo from '@/views/pages/Company/EditCompany/components/CompanyLogo'
import SettingFormField from '@/views/common/components/SettingFormField'
import SettingFormProvider from '@/views/common/components/SettingFormProvider'
import SettingHeader from '@/views/common/components/SettingHeader'
import Spinner from '@standage-jp/digitrad-ui/Atoms/Spinner'
import { ScrollArea, ScrollBar } from '@standage-jp/digitrad-ui/shadcnUI/scroll-area'
import classNames from 'classnames'
import { countries as countriesData } from 'country-data'
import { useEffect, useMemo, useState } from 'react'
import { Check, X } from 'react-feather'
import { useForm } from 'react-hook-form'
import { InputActionMeta } from 'react-select'
import { useGetCompanyOptionsTransform } from '../../AddUser/hooks/useGetCompanyOptionsTransform'
import { TEditUserRequestContent, TUserDetail } from '@/models'
import { buildPath, PATH } from '@/router/path'
import { useTranslation } from 'react-i18next'
import { FormShell } from '@standage-jp/digitrad-ui/Feature/FormShell'
import { useQueryClient } from '@tanstack/react-query'
import FormLockingOverlay from '@/views/common/components/FormLockingOverlay'

interface ICompanyProps {
	user: TUserDetail
}

export default function Company({ user }: ICompanyProps) {
	const { t } = useTranslation()
	const queryClient = useQueryClient()
	const [isLocking, setIsLocking] = useState<boolean>(false)
	const [isReleaseConfirm, setIsReleaseConfirm] = useState<boolean>(false)
	const [isOpenEdit, setIsOpenEdit] = useState<boolean>(false)
	const [inputText, setInputText] = useState<string>('')
	const { data: getCompanies, isLoading } = useSearchCompanies(
		{ limit: 10, sortBy: 'updatedAt', asc: false, namePartial: inputText },
		{ enabled: inputText === '' || inputText.length >= 2 }
	)
	const { companies } = useGetCompanyOptionsTransform(getCompanies?.rows ?? [])

	const { company, sid } = user

	const {
		companyNameFurigana = '',
		companyNameNative = '',
		companyName,
		shortName,
		postalCode,
		country = 'ja',
		state,
		city,
		address1,
		tel,
		telAreaCode,
		url
	} = company || {}

	const { mutateAsync, isPending } = useEditUser(sid)

	const defaultValues = useMemo(
		() => ({
			orgUnitSid: company?.sid
		}),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[user, company]
	)

	const methods = useForm({
		defaultValues
	})

	const handleCompanyInputChanged = (inputText: string, meta?: InputActionMeta) => {
		if (meta?.action !== 'input-blur' && meta?.action !== 'menu-close') {
			setInputText(inputText)
		}
	}

	const { control, reset } = methods
	const onSubmitHandler = async (value: TEditUserRequestContent) => {
		try {
			await mutateAsync(value)
			setIsOpenEdit(false)
			reset(value)
			// TODO: Temporary, update later when api is ready
		} catch (error) {
			console.error(error)
		}
	}

	useEffect(() => {
		reset(defaultValues)
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [defaultValues])
	return (
		<ScrollArea className='tw-flex tw-h-full tw-flex-col tw-gap-4 tw-px-6 tw-py-4'>
			<div className='tw-relative tw-flex tw-flex-col tw-gap-4'>
				<SettingHeader title={t('users.company_setting.title')} hint={t('users.company_setting.desc')} />
				<FormShell
					draftTopic={isOpenEdit ? `internal/user/${user.sid}/company` : undefined}
					form={methods}
					isReleaseConfirm={isReleaseConfirm}
					onChangeReleaseConfirm={releasing => setIsReleaseConfirm(releasing)}
					onSubmit={onSubmitHandler}
					onLockingChange={isLocking => setIsLocking(isLocking)}
					onDeleteDraft={() => {
						queryClient.invalidateQueries({ queryKey: ['user'] })
					}}
				>
					<SettingFormProvider isOpenEdit={isOpenEdit} setIsOpenEdit={company ? undefined : setIsOpenEdit}>
						{!company && (
							<SettingFormField label={t('users.company_setting.title')} value='--'>
								<SelectField
									formatOptionLabel={SingleValue}
									onInputChange={handleCompanyInputChanged}
									isLoading={isLoading}
									options={companies}
									className='tw-flex-1'
									control={control}
									name='orgUnitSid'
									placeholder={t('common.placeholder_select')}
								/>
							</SettingFormField>
						)}{' '}
						{company && (
							<>
								<CompanyLogo src={company?.logo} />
								<SettingFormField
									label={t('users.company_setting.company_name')}
									value={[companyNameFurigana || '', companyNameNative || '', companyName || '']}
									link={buildPath(PATH.EDIT_COMPANY, { companySid: company?.sid })}
								/>
								<SettingFormField label={t('users.company_setting.short_name')} value={shortName || '--'} />
								<SettingFormField
									label={t('users.company_setting.company_address')}
									value={[
										country && countriesData[country].name,
										postalCode || '',
										state || '',
										city || '',
										address1 || ''
									]}
								/>
								<SettingFormField
									label={t('users.company_setting.phone_number')}
									value={telAreaCode && tel ? `+${telAreaCode} ${tel}` : '--'}
								/>

								<SettingFormField label={t('users.company_setting.company_website')} value={url || '--'} />
							</>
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
			<ScrollBar orientation='vertical' />
		</ScrollArea>
	)
}
