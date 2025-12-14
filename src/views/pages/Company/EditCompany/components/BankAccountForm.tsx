import { useAddBankAccount, useEditBankAccount } from '@/api'
import { TCompanyDetail, TBankAccountDetail } from '@/models'
import { InputField, SelectField, SingleValue } from '@/views/common/components/Fields'
import { useGetCountriesTransform } from '@/views/pages/Users/AddUser/hooks/useGetCountriesTransform'
import { yupResolver } from '@hookform/resolvers/yup'
import Spinner from '@standage-jp/digitrad-ui/Atoms/Spinner'
import classNames from 'classnames'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, X } from 'react-feather'
import { useForm } from 'react-hook-form'
import { BankAccountFormValues, schemaFormBankAccount } from '../schema'
import SettingFormField from '../../../../common/components/SettingFormField'
import SettingFormProvider from '../../../../common/components/SettingFormProvider'
import { JP_COUNTRY_ISO } from '@/utilities'
import { useTranslation } from 'react-i18next'
import { InputCountry } from '@/views/common/components/Fields/InputCountry'
import { useGetBankAccountTypesTransform } from '@/views/common/hooks/useGetBankAccountTypesTransform'
import { FormShell } from '@standage-jp/digitrad-ui/Feature/FormShell'
import { useQueryClient } from '@tanstack/react-query'
import FormLockingOverlay from '@/views/common/components/FormLockingOverlay'

interface GeneralInfoProps {
	company: TCompanyDetail
	onOpenForm: (openFormFlg: number) => void
	bankAccount?: TBankAccountDetail | null
	openFormFlg: number
}

const BankAccountForm = ({ company, onOpenForm: onOpenFormCallback, bankAccount, openFormFlg }: GeneralInfoProps) => {
	const { t } = useTranslation()
	const openFormFlgRef = useRef<number>(openFormFlg)
	const queryClient = useQueryClient()
	const [isLocking, setIsLocking] = useState<boolean>(false)
	const [isReleaseConfirm, setIsReleaseConfirm] = useState<boolean>(false)
	const { countries = [] } = useGetCountriesTransform()
	const { bankAccountTypes = [] } = useGetBankAccountTypesTransform()

	const defaultValues = useMemo(
		() => ({
			// Bank
			countryISO: bankAccount?.country ?? JP_COUNTRY_ISO,
			bankName: bankAccount?.bankName ?? '',
			bankCode: bankAccount?.bankCode ?? '',
			bankAddress: bankAccount?.bankAddress ?? '',
			// Bank branch
			branchName: bankAccount?.branchName ?? '',
			branchCode: bankAccount?.branchCode ?? '',

			// Bank account
			bankAccountTypeId: bankAccount?.bankAccountType?.id ?? undefined,
			accountNumber: bankAccount?.accountNumber ?? '',
			accountHolderName: bankAccount?.accountHolderName ?? '',
			accountHolderNameKana: bankAccount?.accountHolderNameKana ?? '',
			accountHolderNameKanji: bankAccount?.accountHolderNameKanji ?? '',
			isMain: true
		}),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[JSON.stringify(bankAccount), countries]
	)

	const methods = useForm<BankAccountFormValues>({
		defaultValues,
		resolver: yupResolver(schemaFormBankAccount)
	})

	const { mutateAsync: mutateAsyncAddBankAccount, isPending: isPendingByAddBankAccount } = useAddBankAccount()
	const { mutateAsync: mutateAsyncEditBankAccount, isPending: isPendingByEditBankAccount } = useEditBankAccount()

	const isPending = useMemo(() => {
		if (isPendingByAddBankAccount || isPendingByEditBankAccount) {
			return true
		}
		return false
	}, [isPendingByAddBankAccount, isPendingByEditBankAccount])

	const { control, reset, setError } = methods

	const onOpenForm = (flag: number) => {
		openFormFlgRef.current = flag
		onOpenFormCallback(flag)
	}

	const errorResponse = (meta: { key: string; value: string }) => {
		for (const key in meta) {
			switch (key) {
				case 'countryISO':
					setError(`countryISO`, { type: 'custom', message: t('companies.bank_account.country_invalid') })
					break
				case 'bankAccountTypeId':
					setError(`bankAccountTypeId`, {
						type: 'custom',
						message: t('companies.bank_account.bank_account_type_invalid')
					})
					break
				// Bank
				case 'bankName':
					setError(`bankName`, { type: 'custom', message: t('companies.bank_account.bank_name_invalid') })
					break
				case 'bankCode':
					setError(`bankCode`, { type: 'custom', message: t('companies.bank_account.bank_code_local_invalid') })
					break
				// Bank branch
				case 'branchName':
					setError(`branchName`, { type: 'custom', message: t('companies.bank_account.branch_name_invalid') })
					break
				case 'branchCode':
					setError(`branchCode`, {
						type: 'custom',
						message: t('companies.bank_account.branch_code_local_invalid')
					})
					break
				// Bank account
				case 'accountNumber':
					setError(`accountNumber`, {
						type: 'custom',
						message: t('companies.bank_account.account_number_invalid')
					})
					break
				case 'accountHolderNameKana':
					setError(`accountHolderNameKana`, {
						type: 'custom',
						message: t('companies.bank_account.account_holder_name_kana_invalid')
					})
					break
				case 'accountHolderNameKanji':
					setError(`accountHolderNameKanji`, {
						type: 'custom',
						message: t('companies.bank_account.account_holder_name_kanji_invalid')
					})
					break

				default:
					break
			}
		}
	}

	const onSubmitHandler = async (value: BankAccountFormValues) => {
		try {
			const country = countries.find(country => country.iso === value.countryISO)

			const bankAccountData = {
				orgUnitUuid: company.uuid,

				// Bank
				countryId: Number(country?.value),
				bankName: value.bankName,
				bankCode: value.bankCode,

				// Branch
				branchName: value.branchName,
				branchCode: value.branchCode,

				// Bank account
				bankAccountTypeId: value.bankAccountTypeId,
				accountNumber: value.accountNumber,
				accountHolderNameKana: value.accountHolderNameKana || '',
				accountHolderNameKanji: value.accountHolderNameKanji || '',

				isMain: true
			}

			let resBankAccount
			if (bankAccount?.id) {
				resBankAccount = await mutateAsyncEditBankAccount({ id: bankAccount.id, body: bankAccountData }).catch(
					error => {
						const meta = error.response.data.meta
						if (meta && Object.keys(meta).length) {
							errorResponse(meta)
						}
						return error
					}
				)
			} else {
				resBankAccount = await mutateAsyncAddBankAccount(bankAccountData).catch(error => {
					const meta = error.response.data.meta
					if (meta && Object.keys(meta).length) {
						errorResponse(meta)
					}
					return error
				})
			}

			if (resBankAccount.id) {
				onOpenForm(0)
			}
		} catch (error) {
			console.error(error)
		}
	}

	useEffect(() => {
		return () => {
			reset()
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [])

	return (
		<>
			<FormShell
				draftTopic={bankAccount?.id ? `internal/company/${company.sid}/bank-account/${bankAccount.id}` : undefined}
				form={methods}
				isReleaseConfirm={isReleaseConfirm}
				onChangeReleaseConfirm={releasing => setIsReleaseConfirm(releasing)}
				onSubmit={onSubmitHandler}
				onLockingChange={isLocking => setIsLocking(isLocking)}
				onDeleteDraft={() => {
					queryClient.invalidateQueries({ queryKey: ['bank-accounts'] })
				}}
			>
				<SettingFormProvider isOpenEdit={true}>
					<SettingFormField label={t('companies.bank_account.bank_information')} value={''}>
						<div className='tw-flex tw-gap-4'>
							<InputCountry
								isRequired
								label={t('country.common.label')}
								className='tw-mb-3  tw-flex-1'
								name='countryISO'
								control={control}
								placeholder=''
								availableCountries={['JP']}
							/>
						</div>

						<div className='tw-mt-4 tw-flex tw-gap-4'>
							<InputField
								isRequired
								className='tw-flex-1'
								label={t('companies.bank_account.bank_name')}
								control={control}
								name='bankName'
							/>
							<InputField
								isRequired
								className='tw-flex-1'
								label={t('companies.bank_account.bank_code')}
								control={control}
								name='bankCode'
							/>
						</div>
						<div className='tw-mt-4 tw-flex tw-gap-4'>
							<InputField
								isRequired
								className='tw-flex-1'
								label={t('companies.bank_account.branch_name')}
								control={control}
								name='branchName'
							/>
							<InputField
								isRequired
								className='tw-flex-1'
								label={t('companies.bank_account.branch_code')}
								control={control}
								name='branchCode'
							/>
						</div>

						<div className='tw-mt-4 tw-flex tw-gap-2'>
							<SelectField
								isRequired
								label={t('companies.bank_account.account_type')}
								formatOptionLabel={SingleValue}
								options={bankAccountTypes}
								className='tw-relative  tw-flex-1'
								control={control}
								name='bankAccountTypeId'
								placeholder={t('common.placeholder_select')}
							/>
						</div>

						<div className='tw-mt-4 tw-flex tw-gap-4'>
							<InputField
								isRequired
								className='tw-flex-1'
								label={t('companies.bank_account.account_number')}
								control={control}
								name='accountNumber'
							/>
						</div>

						<div className='tw-mt-4 tw-flex tw-gap-4'>
							<InputField
								isRequired
								className='tw-flex-1'
								label={t('companies.bank_account.account_holder_name_kana')}
								control={control}
								name='accountHolderNameKana'
							/>
						</div>
						<div className='tw-mt-4 tw-flex tw-gap-4'>
							<InputField
								className='tw-flex-1'
								label={t('companies.bank_account.account_holder_name_kanji')}
								control={control}
								name='accountHolderNameKanji'
							/>
						</div>
					</SettingFormField>
				</SettingFormProvider>

				<div className={classNames('tw-mt-4 tw-flex tw-w-full tw-justify-end tw-gap-4 tw-px-4')}>
					<button
						className={classNames('tw-text-positive-weak', {
							'tw-cursor-pointer': !isPending,
							'hover:tw-text-success-strong1': !isPending
						})}
						disabled={isPending}
						type='submit'
					>
						{isPending ? <Spinner color='#f8951d' type='border' size='sm' /> : <Check className='tw-ease-linear' />}
					</button>
					<button onClick={() => onOpenForm(0)} type='button'>
						<X className='tw-cursor-pointer tw-text-positive-weak tw-ease-linear hover:tw-text-danger-strong1' />
					</button>
				</div>
			</FormShell>
			{isLocking && <FormLockingOverlay onClickRequestEdit={() => setIsReleaseConfirm(true)} />}
		</>
	)
}
export default BankAccountForm
