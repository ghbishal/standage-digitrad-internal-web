import i18n from '@/i18n'
import { REGEX } from '@/utilities'
import { yup } from '@/utilities/helpers/validate'
import { InferType } from 'yup'

export const schemaEditBasicAccount = yup.object().shape({
	lastName: yup
		.string()
		.required(i18n.t('users.common.errors.last_name_required'))
		.matches(/^[\u0041-\u1EF9 ]+$/, i18n.t('users.common.errors.latin_characters')),
	firstName: yup
		.string()
		.required(i18n.t('users.common.errors.first_name_required'))
		.matches(/^[\u0041-\u1EF9 ]+$/, i18n.t('users.common.errors.latin_characters')),
	tel: yup
		.string()
		.required(i18n.t('users.common.errors.phone_number_required'))
		.matches(REGEX.PHONE, i18n.t('users.common.errors.phone_number_invalid')),
	telAreaCode: yup.string().required(),
	lastNameNative: yup.string().optional(),
	firstNameNative: yup.string().optional(),
	lastNameFurigana: yup.string().optional(),
	firstNameFurigana: yup.string().optional(),
	timezone: yup
		.string()
		.optional()
		.transform(value => (!value ? null : value))
		.nullable(),
	countryId: yup
		.number()
		.optional()
		.transform(value => (Number.isNaN(value) ? null : value))
		.nullable(),
	language: yup.string().required(i18n.t('users.common.errors.lang_required')),
	email: yup
		.string()
		.required(i18n.t('users.common.errors.email_required'))
		.email(i18n.t('users.common.errors.email_invalid'))
		.matches(REGEX.EMAIL, i18n.t('users.common.errors.email_invalid')),
	disabledAt: yup
		.date()
		.optional()
		.transform(value => (!value ? null : value))
		.nullable()
})
export type EditBasicAccountFormValues = InferType<typeof schemaEditBasicAccount>
