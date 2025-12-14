import * as yup from 'yup'
import { REGEX } from '@/utilities'
import i18n from '@/i18n'

export const schemaAddCompany = yup.object().shape({
	companyName: yup
		.string()
		.required(i18n.t('companies.common.errors.company_name_required'))
		.matches(REGEX.LATIN_EXTRA, i18n.t('companies.common.errors.company_name_latin')),
	postalCode: yup.string().required(i18n.t('companies.common.errors.postal_code_required')),
	state: yup.string().required(i18n.t('companies.common.errors.state_required')),
	city: yup.string().required(i18n.t('companies.common.errors.city_required')),
	address1: yup.string().required(i18n.t('companies.common.errors.address_required')),
	countryId: yup.number().required(i18n.t('companies.common.errors.country_required')),
	sizeId: yup.number().required(i18n.t('companies.common.errors.size_required')),
	industryId: yup.number().required(i18n.t('companies.common.errors.industry_required')),
	shortName: yup
		.string()
		.trim()
		.matches(REGEX.COMPANY_SHORT_NAME, {
			message: i18n.t('companies.common.errors.company_short_name_invalid'),
			excludeEmptyString: true
		})
		.transform(value => (value ? value : null))
		.nullable()
})
export type AddCompanyFormValues = yup.InferType<typeof schemaAddCompany>
