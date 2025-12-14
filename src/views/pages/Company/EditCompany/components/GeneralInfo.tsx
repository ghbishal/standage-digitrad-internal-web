import { useEditCompany } from '@/api'
import { PATH } from '@/router/path'
import { TCompanyDetail } from '@/models'
import { InputField, SelectField, SingleValue, PhoneField, DatePickerField } from '@/views/common/components/Fields'
import { useGetCountriesAndTimezonesAndLanguagesTransform } from '@/views/pages/Users/AddUser/hooks/useGetCountriesTransform'
import { yupResolver } from '@hookform/resolvers/yup'
import InfoBox from '@standage-jp/digitrad-ui/Molecules/InfoBox'
import { ScrollArea, ScrollBar } from '@standage-jp/digitrad-ui/shadcnUI/scroll-area'
import { Checkbox } from '@standage-jp/digitrad-ui/Control/Checkbox'
import Spinner from '@standage-jp/digitrad-ui/Atoms/Spinner'
import classNames from 'classnames'
import { countries as countriesData } from 'country-data'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Check, X, ExternalLink } from 'react-feather'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import dayjs from 'dayjs'
import { EditGeneralCompanyFormValues, schemaEditGeneralCompany } from '../schema'
import CompanyLogo from './CompanyLogo'
import SettingFormField from '../../../../common/components/SettingFormField'
import SettingFormProvider from '../../../../common/components/SettingFormProvider'
import SettingHeader from '../../../../common/components/SettingHeader'
import { DEFAULT_EMPTY_STRING, STANDAGE_COMPANY_NAME_REGEX, ERROR_TYPE_ENUM, checkIsDisabled } from '@/utilities'
import { useTranslation } from 'react-i18next'
import { useIsCompanyNameExist } from '../../hooks/useValidateCompany'
import { FormShell } from '@standage-jp/digitrad-ui/Feature/FormShell'
import { useQueryClient } from '@tanstack/react-query'
import FormLockingOverlay from '@/views/common/components/FormLockingOverlay'

interface GeneralInfoProps {
	company: TCompanyDetail
}

const GeneralInfo = ({ company }: GeneralInfoProps) => {
	const { t } = useTranslation()
	const queryClient = useQueryClient()
	const [isOpenEdit, setIsOpenEdit] = useState<boolean>(false)
	const [isLocking, setIsLocking] = useState<boolean>(false)
	const [isReleaseConfirm, setIsReleaseConfirm] = useState<boolean>(false)
	const { countries = [] } = useGetCountriesAndTimezonesAndLanguagesTransform()
	const {
		companyNameFurigana,
		companyNameNative,
		companyName,
		shortName,
		postalCode,
		country,
		state,
		city,
		address1,
		tel,
		telAreaCode,
		url,
		uuid,
		id,
		sid,
		disabledAt
	} = company || {}
	const { mutateAsync, isPending } = useEditCompany(sid)

	const defaultValues = useMemo(
		() => ({
			companyName,
			shortName: shortName ?? '',
			companyNameNative: companyNameNative ?? '',
			companyNameFurigana: companyNameFurigana ?? '',
			countryId: Number(countries.find(({ iso }) => iso === country)?.value),
			postalCode: postalCode ?? '',
			state: state ?? '',
			city,
			address1,
			tel: tel ?? '',
			telAreaCode: telAreaCode ?? '',
			url: url ?? '',
			disabledAt: disabledAt ? (dayjs(disabledAt).toDate() as unknown as Date) : null
		}),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[JSON.stringify(company), countries]
	)

	const methods = useForm({
		defaultValues,
		resolver: yupResolver(schemaEditGeneralCompany)
	})

	const { control, reset, getValues } = methods

	const companyNameFormValue = methods.watch('companyName')
	const shortNameFormValue = methods.watch('shortName')
	methods.watch('disabledAt')

	const { isExist: isCompanyNameExist, isLoading: isCompanyNameLoading } = useIsCompanyNameExist({
		name: companyNameFormValue,
		uuid,
		type: 'companyName',
		options: {
			enabled: isOpenEdit && !isPending
		}
	})

	const { isExist: isShortNameExist, isLoading: isShortNameLoading } = useIsCompanyNameExist({
		name: shortNameFormValue ?? '',
		uuid,
		type: 'shortName',
		options: {
			enabled: isOpenEdit && !isPending
		}
	})

	const onSubmitHandler = async (value: EditGeneralCompanyFormValues) => {
		try {
			if (!confirmSameCompanyName) return
			const { tel, telAreaCode, shortName, disabledAt, ...rest } = value

			await mutateAsync({
				tel,
				telAreaCode: tel ? telAreaCode : '',
				shortName: shortName ?? undefined,
				disabledAt: disabledAt ? dayjs(disabledAt).format() : null,
				...rest
			})
			setIsOpenEdit(false)
			reset(value)
		} catch (error) {
			console.error(error)
		}
	}

	const [confirmSameCompanyName, setConfirmSameCompanyName] = useState(true)
	const [isCompanyNameWarning, setIsCompanyNameWarning] = useState(false)
	const [isShortNameNameWarning, setIsShortNameNameWarning] = useState(false)

	const checkValidName = (event: React.ChangeEvent<HTMLInputElement>) => {
		const companyObj = getValues()
		if (
			STANDAGE_COMPANY_NAME_REGEX.test(companyObj.companyName) ||
			STANDAGE_COMPANY_NAME_REGEX.test(companyObj?.shortName || '')
		) {
			if (event.target.name === 'companyName') {
				setIsCompanyNameWarning(true)
			} else {
				setIsShortNameNameWarning(true)
			}

			setConfirmSameCompanyName(false)
		} else {
			if (event.target.name === 'companyName') {
				setIsCompanyNameWarning(false)
			} else {
				setIsShortNameNameWarning(false)
			}

			setConfirmSameCompanyName(true)
		}
	}

	useEffect(() => {
		reset(defaultValues)
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [JSON.stringify(defaultValues)])

	const companyNameToolTipRender = useCallback(
		(isBottom = false) => {
			if (!isCompanyNameExist) {
				return <></>
			}

			return (
				<InfoBox
					block
					className={classNames({ 'tw-mr-8': !isBottom })}
					msg={
						<span className='tw-inline-block'>
							{t('warning.like_some_existing_companies')}{' '}
							<Link
								className='tw-inline-flex tw-items-center tw-gap-0.5'
								target='_blank'
								to={`${PATH.COMPANY}?namePartial=${encodeURIComponent(companyNameFormValue)}`}
							>
								<span className='tw-underline'>{t('link.here')}</span>
								<ExternalLink className='!tw-text-negative-strong' width={'0.729rem'} height={'0.729rem'} />
							</Link>
						</span>
					}
					title=''
					type={'warning'}
				/>
			)
		},
		[companyNameFormValue, isCompanyNameExist, t]
	)

	const shortNameToolTipRender = useCallback(
		(isBottom = false) => {
			if (!isShortNameExist) {
				return <InfoBox block msg={t('warning.company_short_name_rule')} title='' type='info' className='tw-mr-8' />
			}
			return (
				<InfoBox
					block
					className={classNames({ 'tw-mr-8': !isBottom })}
					msg={
						<span className='tw-inline-block'>
							{t('warning.company_short_name_unique')}{' '}
							<Link
								className='tw-inline-flex tw-items-center tw-gap-0.5'
								target='_blank'
								to={`${PATH.COMPANY}?namePartial=${encodeURIComponent(shortNameFormValue ?? '')}`}
							>
								<span className='tw-underline'>{t('link.here')}</span>
								<ExternalLink className='!tw-text-negative-strong' width={'0.729rem'} height={'0.729rem'} />
							</Link>
						</span>
					}
					title=''
					type='error'
				/>
			)
		},
		[isShortNameExist, shortNameFormValue, t]
	)

	const disabledWarningRender = useMemo(() => {
		if (!disabledAt) {
			return null
		}

		const companyDisabled = checkIsDisabled(disabledAt)

		let msg = ''
		if (companyDisabled) {
			msg = t('warning.company_disabled_at')
		} else {
			msg = t('warning.company_disabled_at_time', { time: dayjs(disabledAt).format('YYYY/MM/DD HH:mm') })
		}

		return (
			<InfoBox
				block={true}
				msg={<span className='tw-inline-block'>{msg}</span>}
				title=''
				type={companyDisabled ? 'error' : 'info'}
				className='tw-bg-warning-strong1'
			/>
		)
	}, [t, disabledAt])

	return (
		<ScrollArea className='tw-flex tw-h-full tw-flex-col tw-gap-4 tw-px-6 tw-py-4'>
			<div className='tw-relative tw-flex tw-flex-col tw-gap-4'>
				<SettingHeader title={t('companies.general_info.title')} hint={t('companies.general_info.desc')} />
				<FormShell
					draftTopic={isOpenEdit ? `internal/company/${company.sid}/general_info` : undefined}
					form={methods}
					onLockingChange={isLocking => setIsLocking(isLocking)}
					onSubmit={onSubmitHandler}
					isReleaseConfirm={isReleaseConfirm}
					onChangeReleaseConfirm={releasing => setIsReleaseConfirm(releasing)}
					onDeleteDraft={() => {
						queryClient.invalidateQueries({ queryKey: ['searchCompanies'] })
					}}
				>
					<SettingFormProvider isOpenEdit={isOpenEdit} setIsOpenEdit={setIsOpenEdit}>
						<SettingFormField
							label='ID'
							value={id}
							isOpenEditDisabled={true}
							tooltip={
								// Prevent click events inside this area from bubbling up
								<div
									className='tw-flex tw-flex-col'
									onClick={e => e.stopPropagation()}
									onMouseDown={e => e.stopPropagation()}
								>
									<div className='gap-2 tw-flex tw-items-center'>
										<label className='tw-w-12'>Sid:</label>
										<span>{sid}</span>
									</div>
									<div className='gap-2 tw-flex tw-items-center'>
										<label className='tw-w-12'>UUID:</label>
										<span>{uuid}</span>
									</div>
								</div>
							}
						></SettingFormField>
						<CompanyLogo src={company?.logo} />
						<SettingFormField
							label={t('companies.general_info.company_name')}
							value={[companyNameFurigana ?? '', companyNameNative ?? '', companyName]}
						>
							<InputField
								isRequired
								className='tw-flex-1'
								control={control}
								name='companyName'
								isLoading={isCompanyNameLoading}
								onChange={checkValidName}
								validIcon={isCompanyNameExist ? ERROR_TYPE_ENUM.WARNING : undefined}
								toolTip={companyNameToolTipRender()}
							/>
						</SettingFormField>
						<SettingFormField label={t('companies.general_info.short_name')} value={shortName ?? DEFAULT_EMPTY_STRING}>
							<InputField
								isRequired
								className='tw-flex-1'
								control={control}
								name='shortName'
								onChange={checkValidName}
								isLoading={isShortNameLoading}
								validIcon={isShortNameExist ? ERROR_TYPE_ENUM.INVALID : ERROR_TYPE_ENUM.INFO}
								toolTip={shortNameToolTipRender()}
							/>
						</SettingFormField>
						<SettingFormField
							label={t('companies.general_info.native_name')}
							value={companyNameNative ?? DEFAULT_EMPTY_STRING}
						>
							<InputField isRequired className='tw-flex-1' control={control} name='companyNameNative' />
						</SettingFormField>
						<SettingFormField
							label={t('companies.general_info.furigana_name')}
							value={companyNameFurigana ?? DEFAULT_EMPTY_STRING}
						>
							<InputField isRequired className='tw-flex-1' control={control} name='companyNameFurigana' />
						</SettingFormField>
						<SettingFormField
							label={t('companies.general_info.address')}
							value={[countriesData[country || '']?.name, postalCode ?? '', state ?? '', city, address1]}
						>
							<SelectField
								isRequired
								formatOptionLabel={SingleValue}
								options={countries}
								className='tw-mb-3 tw-flex-1'
								label={t('companies.general_info.country')}
								control={control}
								name='countryId'
								placeholder={t('common.placeholder_select')}
							/>
							<InputField isRequired className='tw-mb-3 tw-flex-1' control={control} name='postalCode' />
							<InputField isRequired className='tw-mb-3 tw-flex-1' control={control} name='state' />
							<InputField isRequired className='tw-mb-3 tw-flex-1' control={control} name='city' />
							<InputField isRequired className='tw-flex-1' control={control} name='address1' />
						</SettingFormField>
						<SettingFormField
							label={t('companies.general_info.phone_number')}
							value={telAreaCode && tel ? `+${telAreaCode} ${tel}` : DEFAULT_EMPTY_STRING}
						>
							<PhoneField className='tw-flex-1' control={control} name='tel' isAreaCode />
						</SettingFormField>

						<SettingFormField label={t('companies.general_info.website')} value={url || DEFAULT_EMPTY_STRING}>
							<InputField isRequired className='tw-flex-1' control={control} name='url' />
						</SettingFormField>
						<SettingFormField
							label={t('companies.general_info.disabled_at')}
							value={disabledAt ? dayjs(disabledAt).format('YYYY/MM/DD HH:mm') : '--'}
						>
							<DatePickerField
								control={control}
								name='disabledAt'
								placeholder={'––––/––/–– --:--'}
								clearable={true}
								displayDefault={true}
								options={{
									dateFormat: 'Y/m/d H:i',
									enableTime: true,
									time_24hr: true
								}}
								confirmable={true}
								confirmMsg={'warning.confirm_modal.company_disabled_at_time_description'}
							/>
						</SettingFormField>
					</SettingFormProvider>
					{!!disabledWarningRender && (
						<div
							className={classNames('tw-mb-4 tw-mt-4 tw-flex tw-w-full tw-justify-start tw-gap-4', {
								'tw-px-4': isOpenEdit
							})}
						>
							{disabledWarningRender}
						</div>
					)}
					{isOpenEdit && (
						<div
							className={classNames('tw-mt-4 tw-flex tw-w-full tw-flex-row tw-items-start tw-px-4', {
								'tw-hidden': !isCompanyNameWarning && !isShortNameNameWarning
							})}
						>
							<Checkbox
								checked={confirmSameCompanyName}
								onChange={() => {
									setConfirmSameCompanyName(!confirmSameCompanyName)
								}}
							/>
							<span className='tw-px-1 tw-text-base tw-text-primary-strong1'>{t('warning.standage_company_name')}</span>
						</div>
					)}

					{isOpenEdit && (isCompanyNameExist || isShortNameExist) && (
						<div className='tw-mt-4 tw-flex tw-w-full tw-flex-row tw-items-start tw-px-4'>
							{isShortNameExist ? shortNameToolTipRender(true) : companyNameToolTipRender(true)}
						</div>
					)}
					<div
						className={classNames('tw-mt-4 tw-flex tw-w-full tw-justify-end tw-gap-4 tw-px-4', {
							'tw-hidden': !isOpenEdit
						})}
					>
						<button
							className={classNames('tw-text-positive-weak', {
								'tw-cursor-pointer': !isPending && confirmSameCompanyName && !isShortNameExist,
								'hover:tw-text-success-strong1': !isPending && confirmSameCompanyName && !isShortNameExist
							})}
							disabled={isPending || !confirmSameCompanyName || isShortNameExist}
							type='submit'
						>
							{isPending ? <Spinner color='#f8951d' type='border' size='sm' /> : <Check className='tw-ease-linear' />}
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
export default GeneralInfo
