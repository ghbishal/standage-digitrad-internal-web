import { REGEX } from '@/utilities'
import { yup } from '@/utilities/helpers/validate'
import { InferType } from 'yup'
import i18n from '@/i18n'

export const schemaEditGeneralCompany = yup.object().shape({
	companyName: yup
		.string()
		.required(i18n.t('companies.common.errors.company_name_required'))
		.matches(REGEX.LATIN_EXTRA, i18n.t('companies.common.errors.company_name_latin')),
	companyNameNative: yup.string(),
	companyNameFurigana: yup.string().optional().furigana(i18n.t('companies.common.errors.furigana_name_required')),
	postalCode: yup
		.string()
		.required(i18n.t('companies.common.errors.postal_code_required'))
		.transform(value => (value ? value : '')),
	state: yup.string().required(i18n.t('companies.common.errors.state_required')),
	city: yup.string().required(i18n.t('companies.common.errors.city_required')),
	address1: yup.string().required(i18n.t('companies.common.errors.address_required')),
	telAreaCode: yup.string(),
	tel: yup
		.string()
		.optional()
		.matches(REGEX.PHONE, {
			message: i18n.t('companies.common.errors.phone_number_invalid'),
			excludeEmptyString: true
		}),
	url: yup.string().optional(),
	countryId: yup.number().required(i18n.t('companies.common.errors.country_required')),
	shortName: yup
		.string()
		.trim()
		.matches(REGEX.COMPANY_SHORT_NAME, {
			message: i18n.t('companies.common.errors.company_short_name_invalid'),
			excludeEmptyString: true
		})
		.transform(value => (value ? value : null))
		.nullable(),
	disabledAt: yup
		.date()
		.optional()
		.transform(value => (!value ? null : value))
		.nullable()
})
export type EditGeneralCompanyFormValues = InferType<typeof schemaEditGeneralCompany>

export const schemaEditDetailCompany = yup.object().shape({
	industryId: yup
		.number()
		.required(i18n.t('companies.common.errors.industry_required'))
		.transform(value => (value ? value : null)),
	sizeId: yup
		.number()
		.required(i18n.t('companies.common.errors.size_required'))
		.transform(value => (value ? value : null)),
	capitalization: yup.string(),
	corporateNum: yup.string(),
	qualifiedInvoiceNumJp: yup
		.string()
		.nullable()
		.transform(value => (value ? value : null))
		.test(
			'qualified-invoice-num-jp-validation',
			i18n.t('companies.common.errors.qualified_invoice_num_jp_invalid'),
			function (value) {
				const regex = REGEX.QUALIFIED_INVOICE_NUM_JP
				/* eslint-disable-next-line no-invalid-this */
				const { createError } = this
				if (value && !regex.test(value)) {
					return createError({
						path: 'qualifiedInvoiceNumJp',
						message: i18n.t('companies.common.errors.qualified_invoice_num_jp_invalid')
					})
				}

				return true
			}
		)
})
export type EditDetailCompanyFormValues = InferType<typeof schemaEditDetailCompany>

export const schemaFormBankAccount = yup.object().shape({
	// Bank
	countryISO: yup.string().required(i18n.t('companies.bank_account.please_choose_country')),
	bankId: yup.number(),
	bankName: yup.string().required(i18n.t('companies.bank_account.please_enter_bank_name')),
	bankCode: yup.string().required(i18n.t('companies.bank_account.please_enter_bank_code_local')),
	// Bank branch
	branchId: yup.number(),
	branchName: yup.string().required(i18n.t('companies.bank_account.please_enter_branch_name')),
	branchCode: yup.string().required(i18n.t('companies.bank_account.please_enter_branch_code_local')),

	// Bank account
	bankAccountTypeId: yup.number().required(i18n.t('companies.bank_account.please_choose_bank_account_type')),
	accountNumber: yup.string().required(i18n.t('companies.bank_account.please_enter_account_number')),
	accountHolderNameKana: yup.string().required(i18n.t('companies.bank_account.please_enter_account_holder_name_kana')),
	accountHolderNameKanji: yup
		.string()
		.nullable()
		.transform(value => (value ? value : null))
})

export type BankAccountFormValues = InferType<typeof schemaFormBankAccount>
