import { useAddUser, useSearchCompanies } from '@/api'
import { PATH } from '@/router/path'
import { InputField, InputPasswordFiled, PhoneField, SelectField, SingleValue } from '@/views/common/components/Fields'
import { yupResolver } from '@hookform/resolvers/yup'
import { ScrollArea, ScrollBar } from '@standage-jp/digitrad-ui/shadcnUI/scroll-area'
import { Button } from '@standage-jp/digitrad-ui/Control/Buttons/Button'
import InfoBox from '@standage-jp/digitrad-ui/Molecules/InfoBox'
import { FC, useState, useEffect } from 'react'
import { FormProvider, SubmitHandler, useForm } from 'react-hook-form'
import { useNavigate, Link } from 'react-router-dom'
import { InputActionMeta } from 'react-select'
import { useGetCompanyOptionsTransform } from './hooks/useGetCompanyOptionsTransform'
import { useGetCountriesAndTimezonesAndLanguagesTransform } from './hooks/useGetCountriesTransform'
import { AddAccountFormValues, schemaAddAccount } from './schema'
import { PageBreadcrumb } from '@/views/layout/MainLayout/Breadcrumb'
import { useTranslation } from 'react-i18next'
import { ExternalLink } from 'react-feather'
import { useGetUserByEmailPartial, useGetUserByEmailExist } from '@/views/common/hooks/useGetUser'
import { ERROR_TYPE_ENUM } from '@/utilities'
import { validateEmail } from '@/utilities/helpers/validate'

const AddUserPage: FC = () => {
	const navigate = useNavigate()
	const { t } = useTranslation()
	const [inputText, setInputText] = useState<string>('')
	const [emailPartial, setEmailPartial] = useState<string>('')
	const [isEmailPartialExist, setIsEmailPartialExist] = useState<boolean>(false)
	const [isOtherEmailPartialExist, setIsOtherEmailPartialExist] = useState<boolean>(false)
	const typingDelay = 500 // milliseconds

	const { countries, languages, timezones } = useGetCountriesAndTimezonesAndLanguagesTransform()
	const { data: getCompanies, isLoading } = useSearchCompanies(
		{ limit: 10, sortBy: 'updatedAt', asc: false, namePartial: inputText },
		{ enabled: inputText === '' || inputText.length >= 2 }
	)
	const { mutateAsync, isPending } = useAddUser()
	const { companies } = useGetCompanyOptionsTransform(getCompanies?.rows ?? [], true)

	const handleCompanyInputChanged = (inputText: string, meta?: InputActionMeta) => {
		if (meta?.action !== 'input-blur' && meta?.action !== 'menu-close') {
			setInputText(inputText)
		}
	}

	const methods = useForm({
		resolver: yupResolver(schemaAddAccount)
	})

	const { control, handleSubmit, setError, clearErrors } = methods

	const isAllowCheckExist = () => {
		return !!emailPartial && !!validateEmail(emailPartial)
	}

	const { data: userExistData, isLoading: isUserExistDataLoading } = useGetUserByEmailExist(emailPartial, {
		enabled: isAllowCheckExist()
	})

	const { data: otherUserExistData, isLoading: isOtherUserExistDataLoading } = useGetUserByEmailPartial(emailPartial, {
		enabled: isAllowCheckExist() && !isUserExistDataLoading && !userExistData
	})

	const emailText = methods.watch(`email`)

	useEffect(() => {
		const emaiTimeout = setTimeout(() => {
			setEmailPartial(emailText)
		}, typingDelay)
		return () => {
			clearTimeout(emaiTimeout)
		}
	}, [emailText, typingDelay])

	useEffect(() => {
		let emailExist = false
		let otherEmailExist = false
		clearErrors(`${'email'}`)
		if (emailPartial) {
			if (!validateEmail(emailPartial)) {
				setError(`email`, { type: 'custom', message: t('users.common.errors.email_valid') })
			} else if (userExistData) {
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
	}, [emailPartial, userExistData, otherUserExistData, validateEmail])

	const isShowWarningExist = () => {
		if (emailPartial && validateEmail(emailPartial) && (isEmailPartialExist || isOtherEmailPartialExist)) {
			return true
		}
		return false
	}

	const onSubmitHandler: SubmitHandler<AddAccountFormValues> = async value => {
		try {
			const data = await mutateAsync(value)
			navigate(`${PATH.USER}/${data.sid}/edit`)
		} catch (error) {
			console.error(error)
		}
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

	const getEmailValidIcon = () => {
		if (isEmailPartialExist) return ERROR_TYPE_ENUM.INVALID
		else if (isOtherEmailPartialExist) return ERROR_TYPE_ENUM.WARNING
		else return undefined
	}

	return (
		<>
			<PageBreadcrumb
				breadcrumbs={[
					{
						title: t('users.common.title'),
						to: `${PATH.USER}`
					},
					{
						title: t('users.add.form.title'),
						to: '#',
						isActive: true
					}
				]}
			/>
			<ScrollArea className='tw-flex tw-h-full tw-items-stretch tw-justify-center tw-bg-[#F6F7F9]'>
				<div className='tw-flex tw-w-full tw-flex-col tw-overflow-auto tw-rounded-md  tw-bg-negative-strong tw-p-4 tw-shadow-card'>
					<section className='tw-flex tw-flex-col tw-items-center tw-space-y-2 tw-px-6 '>
						<div className='tw-flex tw-justify-between'>
							<div className='tw-flex tw-items-center tw-space-x-6'>
								<p className='tw-text-h3 tw-text-primary-strong2'>{t('users.add.form.title')}</p>
							</div>
						</div>
					</section>
					<FormProvider {...methods}>
						<form
							className='tw-relative tw-flex tw-flex-col tw-items-center tw-justify-center tw-px-6 tw-py-3'
							onSubmit={handleSubmit(onSubmitHandler)}
						>
							<div className='tw-mb-4 tw-w-full tw-max-w-[40rem] tw-border-b tw-border-trans-muted tw-pb-6'>
								<h4 className='tw-mb-4  tw-text-center tw-text-[1.125rem] tw-leading-[120%] tw-text-positive-strong'>
									{t('users.add.form.login_information')}
								</h4>

								<div className='tw-mt-4 tw-flex tw-gap-4'>
									<InputField
										isRequired
										className='tw-flex-1 '
										label={t('users.add.form.email')}
										control={control}
										name='email'
										isLoading={isUserExistDataLoading || isOtherUserExistDataLoading}
										validIcon={getEmailValidIcon()}
										toolTip={emailToolTipRender()}
									/>
									<PhoneField
										isRequired
										className='tw-flex-1'
										label={t('users.add.form.phone')}
										control={control}
										name='tel'
										isAreaCode
									/>
								</div>
								<div className='tw-mt-4 tw-flex tw-gap-4'>
									<InputPasswordFiled
										isRequired
										className='tw-flex-1 '
										label={t('users.add.form.password')}
										control={control}
										name='password'
									/>
									<InputPasswordFiled
										isRequired
										className='tw-flex-1'
										label={t('users.add.form.password_confirm')}
										control={control}
										name='passwordConfirm'
									/>
								</div>
							</div>
							<div className='tw-mb-4 tw-w-full tw-max-w-[40rem] tw-border-b tw-border-trans-muted tw-pb-6'>
								<h4 className='tw-mb-4 tw-text-center tw-text-[1.125rem] tw-leading-[120%] tw-text-positive-strong'>
									{t('users.add.form.user_information')}
								</h4>

								<div className='tw-mt-4 tw-flex tw-gap-4'>
									<InputField
										isRequired
										className='tw-flex-1'
										label={t('users.add.form.last_name')}
										control={control}
										name='lastName'
									/>
									<InputField
										isRequired
										className='tw-flex-1'
										label={t('users.add.form.first_name')}
										control={control}
										name='firstName'
									/>
								</div>
								<div className='tw-mt-4 tw-flex tw-gap-4'>
									<InputField
										className='tw-flex-1'
										label={t('users.add.form.last_name_native')}
										control={control}
										name='lastNameNative'
									/>
									<InputField
										className='tw-flex-1'
										label={t('users.add.form.first_name_native')}
										control={control}
										name='firstNameNative'
									/>
								</div>
								<div className='tw-mt-4 tw-flex tw-gap-4'>
									<InputField
										className='tw-flex-1'
										label={t('users.add.form.last_name_furigana')}
										control={control}
										name='lastNameFurigana'
									/>
									<InputField
										className='tw-flex-1'
										label={t('users.add.form.first_name_furigana')}
										control={control}
										name='firstNameFurigana'
									/>
								</div>
								<div className='tw-mt-4 tw-flex tw-gap-4'>
									<SelectField
										isClearable
										formatOptionLabel={SingleValue}
										options={timezones}
										className='tw-flex-1'
										label={t('users.add.form.timezone')}
										control={control}
										name='timezone'
										placeholder={t('common.placeholder_select')}
									/>
									<SelectField
										isClearable
										formatOptionLabel={SingleValue}
										options={countries}
										className='tw-flex-1'
										label={t('users.add.form.country')}
										control={control}
										name='countryId'
										placeholder={t('common.placeholder_select')}
									/>
								</div>
								<div className='tw-mt-4 tw-flex tw-gap-4'>
									<SelectField
										isClearable
										formatOptionLabel={SingleValue}
										options={languages}
										className='tw-flex-1'
										label={t('users.add.form.language')}
										control={control}
										name='language'
										isRequired
										placeholder={t('common.placeholder_select')}
									/>
									<SelectField
										isClearable
										formatOptionLabel={SingleValue}
										onInputChange={handleCompanyInputChanged}
										isLoading={isLoading}
										options={companies}
										className='tw-flex-1'
										label={t('users.add.form.company')}
										control={control}
										name='companyUuid'
										placeholder={t('common.placeholder_select')}
									/>
								</div>
							</div>
							{isShowWarningExist() && (
								<div className={`tw-mt-4 tw-flex tw-w-full tw-max-w-[40rem] tw-flex-row tw-items-start`}>
									{emailToolTipRender()}
								</div>
							)}
							<div className='tw-mt-4 tw-flex tw-w-full  tw-max-w-[40rem] tw-gap-4'>
								<Button onClick={() => navigate(-1)} outline className='tw-flex-1' type='button'>
									{t('common.btn_back')}
								</Button>
								<Button
									isLoading={isPending}
									disabled={
										(emailPartial && !validateEmail(emailPartial)) ||
										isEmailPartialExist ||
										isLoading ||
										isUserExistDataLoading
									}
									className='tw-flex-1'
									type='submit'
								>
									{t('common.btn_submit')}
								</Button>
							</div>
						</form>
					</FormProvider>
					<ScrollBar orientation='vertical' />
				</div>
			</ScrollArea>
		</>
	)
}
export default AddUserPage
