import { PATH } from '@/router/path'
import { DatePickerField, InputField, PhoneField, SelectField, SingleValue } from '@/views/common/components/Fields'
import SettingFormField from '@/views/common/components/SettingFormField'
import SettingFormProvider from '@/views/common/components/SettingFormProvider'
import SettingHeader from '@/views/common/components/SettingHeader'
import { yupResolver } from '@hookform/resolvers/yup'
import { ScrollArea, ScrollBar } from '@standage-jp/digitrad-ui/shadcnUI/scroll-area'
import Spinner from '@standage-jp/digitrad-ui/Atoms/Spinner'
import UserAvatar from '@standage-jp/digitrad-ui/Molecules/UserAvatar'
import InfoBox from '@standage-jp/digitrad-ui/Molecules/InfoBox'
import classNames from 'classnames'
import { countries as countriesData } from 'country-data'
import { useEffect, useMemo, useState } from 'react'
import { Check, X, ExternalLink } from 'react-feather'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import dayjs from 'dayjs'
import { useGetCountriesAndTimezonesAndLanguagesTransform } from '../../AddUser/hooks/useGetCountriesTransform'
import { EditBasicAccountFormValues, schemaEditBasicAccount } from '../schema'
import { useEditUser } from '@/api'
import { useTranslation } from 'react-i18next'
import { useGetUserByEmailPartial, useGetUserByEmailExist } from '@/views/common/hooks/useGetUser'
import { checkIsDisabled, ERROR_TYPE_ENUM } from '@/utilities'
import { validateEmail } from '@/utilities/helpers/validate'
import { TUserDetail } from '@/models'
import { FormShell } from '@standage-jp/digitrad-ui/Feature/FormShell'
import { useQueryClient } from '@tanstack/react-query'
import FormLockingOverlay from '@/views/common/components/FormLockingOverlay'

interface BasicSettingProps {
	user: TUserDetail
}

const BasicSetting = ({ user }: BasicSettingProps) => {
	const { t } = useTranslation()
	const queryClient = useQueryClient()
	const [isOpenEdit, setIsOpenEdit] = useState<boolean>(false)
	const [isLocking, setIsLocking] = useState<boolean>(false)
	const [isReleaseConfirm, setIsReleaseConfirm] = useState<boolean>(false)
	const [emailPartial, setEmailPartial] = useState<string>('')
	const [isEmailPartialExist, setIsEmailPartialExist] = useState<boolean>(false)
	const [isOtherEmailPartialExist, setIsOtherEmailPartialExist] = useState<boolean>(false)
	const typingDelay = 500 // milliseconds

	const { countries, languages, timezones } = useGetCountriesAndTimezonesAndLanguagesTransform()
	const {
		tel,
		telAreaCode,
		country,
		timezone,
		language,
		firstName,
		lastName,
		firstNameNative = '',
		lastNameNative = '',
		firstNameFurigana = '',
		lastNameFurigana = '',
		uuid,
		email,
		disabledAt = null,
		id,
		sid
	} = user || {}
	const { mutateAsync, isPending } = useEditUser(sid)

	const defaultValues = useMemo(
		() => ({
			email,
			firstName,
			lastName,
			firstNameNative: firstNameNative || '',
			lastNameNative: lastNameNative || '',
			firstNameFurigana: firstNameFurigana || '',
			lastNameFurigana: lastNameFurigana || '',
			tel,
			telAreaCode,
			countryId: Number(countries.find(({ iso }) => iso === country)?.value),
			timezone: timezone || '',
			language: language || '',
			disabledAt: disabledAt ? (dayjs(disabledAt).toDate() as unknown as Date) : null
		}),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[user, countries]
	)

	const methods = useForm({
		defaultValues,
		resolver: yupResolver(schemaEditBasicAccount)
	})

	const isAllowCheckExist = () => {
		return isOpenEdit && !isPending && !!emailPartial && !!validateEmail(emailPartial)
	}

	const { control, reset, setError, clearErrors } = methods
	const { data: userExistData, isLoading: isUserExistDataLoading } = useGetUserByEmailExist(emailPartial, {
		enabled: isAllowCheckExist()
	})

	const { data: otherUserExistData, isLoading: isOtherUserExistDataLoading } = useGetUserByEmailPartial(emailPartial, {
		enabled: isAllowCheckExist() && !isUserExistDataLoading && !userExistData
	})

	const emailText = methods.watch(`email`)
	methods.watch('disabledAt')

	useEffect(() => {
		let emaiTimeout = null
		emaiTimeout = setTimeout(() => {
			setEmailPartial(emailText)
		}, typingDelay)

		return () => {
			if (emaiTimeout) {
				clearTimeout(emaiTimeout)
			}
		}
	}, [emailText, typingDelay])

	useEffect(() => {
		let emailExist = false
		let otherEmailExist = false
		clearErrors(`${'email'}`)
		if (emailPartial) {
			if (!validateEmail(emailPartial)) {
				setError(`email`, { type: 'custom', message: t('users.common.errors.email_valid') })
			} else if (userExistData && user.uuid != userExistData.uuid) {
				emailExist = true
				setError(`email`, { type: 'custom', message: t('users.common.errors.email_existed') })
			} else {
				if (otherUserExistData) {
					otherEmailExist = true
				}
			}
		}
		setIsEmailPartialExist(emailExist)
		setIsOtherEmailPartialExist(otherEmailExist)
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [emailPartial, userExistData, otherUserExistData])

	const onSubmitHandler = async (value: EditBasicAccountFormValues) => {
		try {
			const data = {
				...value,
				disabledAt: value.disabledAt ? dayjs(value.disabledAt).format() : null
			}

			await mutateAsync(data)
			setIsOpenEdit(false)
			reset(value)
			// TODO: Temporary, update later when api is ready
		} catch (error) {
			console.error(error)
		}
	}

	const isShowWarningExist = () => {
		if (
			isOpenEdit &&
			emailPartial &&
			(isEmailPartialExist || isOtherEmailPartialExist) &&
			validateEmail(emailPartial)
		) {
			return true
		}
		return false
	}
	const emailToolTipRender = () => {
		if (!isShowWarningExist()) {
			return null
		}

		return (
			<InfoBox
				block={true}
				msg={
					<span className='tw-inline-block'>
						{t('warning.like_some_existing_users')}{' '}
						<Link
							className='tw-inline-flex tw-items-center tw-gap-0.5'
							target='_blank'
							to={`${PATH.USER}?emailPartial=${encodeURIComponent(emailPartial)}`}
						>
							<span className='tw-underline'>{t('link.here')}</span>
							<ExternalLink className='!tw-text-negative-strong' width={'0.729rem'} height={'0.729rem'} />
						</Link>
					</span>
				}
				title=''
				type={isEmailPartialExist ? 'error' : 'warning'}
			/>
		)
	}

	const disabledWarningRender = useMemo(() => {
		if (!(user.disabledAt || (user.company && user.company.disabledAt))) {
			return null
		}

		const userDisabled = checkIsDisabled(user.disabledAt)
		const companyDisabled = user.company?.disabledAt ? checkIsDisabled(user.company.disabledAt) : false

		let msg = ''
		if (userDisabled) {
			msg = t('warning.user_disabled_at')
		} else if (companyDisabled) {
			msg = t('warning.user_disabled_by_company')
		} else if (user.disabledAt || user.company?.disabledAt) {
			if (user.disabledAt && user.company?.disabledAt) {
				if (dayjs(user.disabledAt).isAfter(dayjs(user.company.disabledAt))) {
					msg = t('warning.user_disabled_at_time', { time: dayjs(user.disabledAt).format('YYYY/MM/DD HH:mm') })
				} else {
					msg = t('warning.user_disabled_by_company_time', {
						time: dayjs(user.company.disabledAt).format('YYYY/MM/DD HH:mm')
					})
				}
			} else if (user.disabledAt) {
				msg = t('warning.user_disabled_at_time', { time: dayjs(user.disabledAt).format('YYYY/MM/DD HH:mm') })
			} else if (user.company?.disabledAt) {
				msg = t('warning.user_disabled_by_company_time', {
					time: dayjs(user.company?.disabledAt).format('YYYY/MM/DD HH:mm')
				})
			}
		}

		return (
			<InfoBox
				block={true}
				msg={<span className='tw-inline-block'>{msg}</span>}
				title=''
				type={userDisabled || companyDisabled ? 'error' : 'info'}
				className='tw-bg-warning-strong1'
			/>
		)
	}, [t, user])

	const getEmailValidIcon = () => {
		if (isEmailPartialExist) return ERROR_TYPE_ENUM.INVALID
		else if (isOtherEmailPartialExist) return ERROR_TYPE_ENUM.WARNING
		else return undefined
	}

	useEffect(() => {
		reset(defaultValues)
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [defaultValues])

	return (
		<ScrollArea className='tw-flex tw-h-full tw-flex-col tw-gap-4 tw-px-6 tw-py-4'>
			<div className='tw-relative tw-flex tw-flex-col tw-gap-4'>
				<SettingHeader title={t('users.basic_setting.sub_title')} hint={t('users.basic_setting.desc')} />
				<FormShell
					draftTopic={isOpenEdit ? `internal/user/${user.sid}/basic-setting` : undefined}
					form={methods}
					isReleaseConfirm={isReleaseConfirm}
					onChangeReleaseConfirm={releasing => setIsReleaseConfirm(releasing)}
					onSubmit={onSubmitHandler}
					onLockingChange={isLocking => {
						setIsLocking(isLocking)
					}}
					onDeleteDraft={() => {
						queryClient.invalidateQueries({ queryKey: ['user'] })
					}}
				>
					<SettingFormProvider isOpenEdit={isOpenEdit} setIsOpenEdit={setIsOpenEdit}>
						<SettingFormField
							label='ID'
							value={id}
							isOpenEditDisabled={true}
							tooltip={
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
						/>
						<div className='tw-flex tw-flex-row tw-items-center tw-justify-start tw-gap-4 tw-px-4 tw-py-3'>
							<h4 className='tw-flex-[0_0_8rem] tw-text-base tw-text-positive-strong'>
								{t('users.basic_setting.avatar')}
							</h4>
							<UserAvatar
								showName={false}
								avatar={user?.photo ?? ''}
								avatarSize={70}
								firstName={firstName}
								lastName={lastName}
							/>
						</div>

						<SettingFormField
							label={t('users.basic_setting.name')}
							value={[
								`${firstName || ''} ${lastName || ''}`.trim() || '--',
								`${firstNameNative || ''} ${lastNameNative || ''}`.trim() || '--',
								`${firstNameFurigana || ''} ${lastNameFurigana || ''}`.trim() || '--'
							]}
						>
							<InputField
								label={t('users.basic_setting.first_name')}
								isRequired
								className='tw-mb-3 tw-flex-1'
								control={control}
								name='firstName'
							/>
							<InputField
								label={t('users.basic_setting.last_name')}
								isRequired
								className='tw-mb-3 tw-flex-1'
								control={control}
								name='lastName'
							/>
							<InputField
								label={t('users.basic_setting.first_name_native')}
								className='tw-mb-3 tw-flex-1'
								control={control}
								name='firstNameNative'
							/>
							<InputField
								label={t('users.basic_setting.last_name_native')}
								className='tw-mb-3 tw-flex-1'
								control={control}
								name='lastNameNative'
							/>
							<InputField
								label={t('users.basic_setting.first_name_furigana')}
								className='tw-mb-3 tw-flex-1'
								control={control}
								name='firstNameFurigana'
							/>
							<InputField
								label={t('users.basic_setting.last_name_furigana')}
								className='tw-mb-3 tw-flex-1'
								control={control}
								name='lastNameFurigana'
							/>
						</SettingFormField>
						<SettingFormField label={t('users.basic_setting.email')} value={email}>
							<InputField
								isRequired
								className='tw-flex-1'
								control={control}
								name='email'
								isLoading={isUserExistDataLoading || isOtherUserExistDataLoading}
								validIcon={getEmailValidIcon()}
								toolTip={emailToolTipRender()}
							/>
						</SettingFormField>
						<SettingFormField
							label={t('users.basic_setting.phone_number')}
							value={`+${telAreaCode?.replace('+', '') || ''} ${tel || ''} `.trim() || '--'}
						>
							<PhoneField isRequired className='tw-flex-1' control={control} name='tel' isAreaCode />
						</SettingFormField>
						<SettingFormField
							label={t('users.basic_setting.location')}
							value={countriesData[country as string]?.name || '--'}
						>
							<SelectField
								isRequired
								formatOptionLabel={SingleValue}
								options={countries}
								className='tw-flex-1'
								control={control}
								name='countryId'
								placeholder={t('common.placeholder_select')}
							/>
						</SettingFormField>
						<SettingFormField label={t('users.basic_setting.timezone')} value={timezone || '--'}>
							<SelectField
								formatOptionLabel={SingleValue}
								options={timezones}
								className='tw-flex-1'
								control={control}
								name='timezone'
								placeholder={t('common.placeholder_select')}
							/>
						</SettingFormField>
						<SettingFormField label={t('users.basic_setting.language')} value={language || '--'}>
							<SelectField
								formatOptionLabel={SingleValue}
								options={languages}
								className='tw-flex-1'
								control={control}
								name='language'
								placeholder={t('common.placeholder_select')}
							/>
						</SettingFormField>
						<SettingFormField
							label={t('users.basic_setting.disabled_at')}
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
								confirmMsg={'warning.confirm_modal.user_disabled_at_time_description'}
							/>
						</SettingFormField>
					</SettingFormProvider>
					{isShowWarningExist() && (
						<div className='tw-mt-4 tw-flex tw-w-full tw-justify-start tw-gap-4 tw-px-4'>{emailToolTipRender()}</div>
					)}

					{!!disabledWarningRender && (
						<div
							className={classNames('tw-mb-4 tw-mt-4 tw-flex tw-w-full tw-justify-start tw-gap-4', {
								'tw-px-4': isOpenEdit
							})}
						>
							{disabledWarningRender}
						</div>
					)}

					<div
						className={classNames('tw-mt-4 tw-flex tw-w-full tw-justify-end tw-gap-4 tw-px-4', {
							'tw-hidden': !isOpenEdit
						})}
					>
						<button
							disabled={
								isPending ||
								(emailPartial && !validateEmail(emailPartial)) ||
								isEmailPartialExist ||
								isUserExistDataLoading
							}
							type='submit'
						>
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

export default BasicSetting
