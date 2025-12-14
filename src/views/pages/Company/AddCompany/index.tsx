import { useAddCompany } from '@/api'
import { PATH } from '@/router/path'
import { PageBreadcrumb } from '@/views/layout/MainLayout/Breadcrumb'
import { InputField, SelectField, SingleValue } from '@/views/common/components/Fields'
import { yupResolver } from '@hookform/resolvers/yup'
import { Button } from '@standage-jp/digitrad-ui/Control/Buttons/Button'
import { Checkbox } from '@standage-jp/digitrad-ui/Control/Checkbox'
import InfoBox from '@standage-jp/digitrad-ui/Molecules/InfoBox'
import { ScrollArea, ScrollBar } from '@standage-jp/digitrad-ui/shadcnUI/scroll-area'
import { FC, useState, useMemo } from 'react'
import { FormProvider, SubmitHandler, useForm } from 'react-hook-form'
import { useNavigate, Link } from 'react-router-dom'
import { useGetCountriesAndTimezonesAndLanguagesTransform } from '../../Users/AddUser/hooks/useGetCountriesTransform'
import { useGetIndustriesAndSizes } from './hooks/useGetIndustriesAndSizesTransform'
import { AddCompanyFormValues, schemaAddCompany } from './schema'
import classNames from 'classnames'
import { STANDAGE_COMPANY_NAME_REGEX, ERROR_TYPE_ENUM } from '@/utilities'
import { useTranslation } from 'react-i18next'
import { ExternalLink } from 'react-feather'
import { useIsCompanyNameExist } from '../hooks/useValidateCompany'

const AddCompanyPage: FC = () => {
	const { t } = useTranslation()
	const navigate = useNavigate()
	const { countries } = useGetCountriesAndTimezonesAndLanguagesTransform()
	const { industries, sizes } = useGetIndustriesAndSizes()
	const methods = useForm<AddCompanyFormValues>({
		resolver: yupResolver(schemaAddCompany)
	})

	const { control, handleSubmit, getValues } = methods

	const { mutateAsync, isPending } = useAddCompany()

	const companyNameFormValue = methods.watch('companyName')
	const shortNameFormValue = methods.watch('shortName')

	const { isExist: isCompanyNameExist, isLoading: isCompanyNameLoading } = useIsCompanyNameExist({
		name: companyNameFormValue,
		uuid: '',
		type: 'companyName'
	})

	const { isExist: isShortNameExist, isLoading: isShortNameLoading } = useIsCompanyNameExist({
		name: shortNameFormValue ?? '',
		uuid: '',
		type: 'shortName'
	})

	const onSubmitHandler: SubmitHandler<AddCompanyFormValues> = async value => {
		try {
			if (!confirmSameCompanyName) return
			const { sid } = await mutateAsync({ ...value, shortName: value.shortName ?? undefined })
			navigate(`${PATH.COMPANY}/${sid}/edit`)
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

	const companyNameToolTipRender = useMemo(() => {
		if (!isCompanyNameExist) {
			return <></>
		}

		return (
			<InfoBox
				block={true}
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
	}, [companyNameFormValue, isCompanyNameExist, t])

	const shortNameToolTipRender = useMemo(() => {
		if (!isShortNameExist) {
			return <InfoBox block msg={t('warning.company_short_name_rule')} title='' type='info' />
		}
		return (
			<InfoBox
				block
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
	}, [isShortNameExist, shortNameFormValue, t])

	return (
		<>
			<PageBreadcrumb
				breadcrumbs={[
					{
						title: t('companies.common.title'),
						to: `${PATH.COMPANY}`
					},
					{
						title: t('companies.add.title'),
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
								<p className='tw-text-h3 tw-text-primary-strong2'>{t('companies.add.title')}</p>
							</div>
						</div>
					</section>
					<FormProvider {...methods}>
						<form
							className='tw-flex tw-flex-col tw-items-center tw-justify-center tw-px-6 tw-py-3'
							onSubmit={handleSubmit(onSubmitHandler)}
						>
							<div className='tw-mb-4 tw-w-full tw-max-w-[40rem] tw-border-b tw-border-trans-muted tw-pb-6'>
								<h4 className='tw-mb-4 tw-text-center tw-text-[1.125rem] tw-leading-[120%] tw-text-positive-strong'>
									{t('companies.add.information')}
								</h4>

								<div className='tw-mt-4 tw-flex tw-gap-4'>
									<InputField
										isRequired
										className='tw-flex-1'
										label={t('companies.add.form.name')}
										control={control}
										name='companyName'
										isLoading={isCompanyNameLoading}
										onChange={checkValidName}
										validIcon={isCompanyNameExist ? ERROR_TYPE_ENUM.WARNING : undefined}
										toolTip={companyNameToolTipRender}
									/>
									<InputField
										className='tw-flex-1'
										label={t('companies.add.form.short_name')}
										control={control}
										name='shortName'
										onChange={checkValidName}
										isLoading={isShortNameLoading}
										validIcon={isShortNameExist ? ERROR_TYPE_ENUM.INVALID : ERROR_TYPE_ENUM.INFO}
										toolTip={shortNameToolTipRender}
									/>
								</div>
								<div className='tw-mt-4 tw-flex tw-gap-4'>
									<SelectField
										formatOptionLabel={SingleValue}
										isRequired
										options={sizes}
										className='tw-flex-1 '
										label={t('companies.add.form.size')}
										control={control}
										name='sizeId'
										placeholder={t('common.placeholder_select')}
									/>
									<SelectField
										formatOptionLabel={SingleValue}
										isRequired
										options={industries}
										className='tw-flex-1'
										label={t('companies.add.form.industry')}
										control={control}
										name='industryId'
										placeholder={t('common.placeholder_select')}
									/>
								</div>
							</div>
							<div className='tw-mb-4 tw-w-full tw-max-w-[40rem] tw-border-b tw-border-trans-muted tw-pb-6'>
								<h4 className='tw-mb-4 tw-text-center tw-text-[1.125rem] tw-leading-[120%] tw-text-positive-strong'>
									{t('companies.add.form.address')}
								</h4>

								<div className='tw-mt-4 tw-flex tw-gap-4'>
									<SelectField
										isRequired
										formatOptionLabel={SingleValue}
										options={countries}
										className='tw-flex-1'
										label={t('companies.add.form.country')}
										control={control}
										name='countryId'
										placeholder={t('common.placeholder_select')}
									/>
									<InputField
										isRequired
										className='tw-flex-1'
										label={t('companies.add.form.postal_code')}
										control={control}
										name='postalCode'
									/>
								</div>
								<div className='tw-mt-4 tw-flex tw-gap-4'>
									<InputField
										isRequired
										className='tw-flex-1'
										label={t('companies.add.form.state')}
										control={control}
										name='state'
									/>
									<InputField
										isRequired
										className='tw-flex-1'
										label={t('companies.add.form.city')}
										control={control}
										name='city'
									/>
								</div>
								<InputField
									isRequired
									className='tw-flex-1'
									label={t('companies.add.form.address1')}
									control={control}
									name='address1'
								/>
							</div>
							<div
								className={classNames('tw-mt-4 tw-flex tw-w-full tw-max-w-[40rem] tw-flex-row  tw-items-start', {
									'tw-hidden': !isCompanyNameWarning && !isShortNameNameWarning
								})}
							>
								<Checkbox
									checked={confirmSameCompanyName}
									onChange={() => {
										setConfirmSameCompanyName(!confirmSameCompanyName)
									}}
								/>
								<span className='tw-px-1 tw-text-base tw-text-primary-strong1'>
									{t('warning.standage_company_name')}
								</span>
							</div>
							{(isCompanyNameExist || isShortNameExist) && (
								<div className='tw-mt-4 tw-flex tw-w-full tw-max-w-[40rem] tw-flex-row  tw-items-start'>
									{isShortNameExist ? shortNameToolTipRender : companyNameToolTipRender}
								</div>
							)}
							<div className='tw-mt-4 tw-flex tw-w-full tw-max-w-[40rem] tw-gap-4'>
								<Button onClick={() => navigate(-1)} outline className='tw-flex-1' type='button'>
									{t('common.btn_back')}
								</Button>
								<Button
									isLoading={isPending}
									disabled={!confirmSameCompanyName || isShortNameExist}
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
export default AddCompanyPage
