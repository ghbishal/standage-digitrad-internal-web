import i18n from '@/i18n'
import { REGEX } from '@/utilities'
import { yup } from '@/utilities/helpers/validate'
import { InferType } from 'yup'

export const schemaAddAccount = yup.object().shape({
	lastName: yup
		.string()
		.required(i18n.t('users.common.errors.last_name_required'))
		.matches(/^[\u0041-\u1EF9 ]+$/, i18n.t('users.common.errors.latin_characters')),
	firstName: yup
		.string()
		.required(i18n.t('users.common.errors.first_name_required'))
		.matches(/^[\u0041-\u1EF9 ]+$/, i18n.t('users.common.errors.latin_characters')),
	email: yup
		.string()
		.required(i18n.t('users.common.errors.email_required'))
		.email(i18n.t('users.common.errors.email_invalid'))
		.matches(REGEX.EMAIL, i18n.t('users.common.errors.email_invalid')),
	tel: yup
		.string()
		.required(i18n.t('users.common.errors.phone_number_required'))
		.matches(REGEX.PHONE, i18n.t('users.common.errors.phone_number_invalid')),
	telAreaCode: yup.string().required(),
	password: yup
		.string()
		.required(i18n.t('users.common.errors.password_required'))
		.min(6, i18n.t('users.common.errors.password_min_length')),
	passwordConfirm: yup
		.string()
		.required(i18n.t('users.common.errors.password_reenter_required'))
		.oneOf([yup.ref('password'), 'null'], i18n.t('users.common.errors.password_confirm_invalid')),
	lastNameNative: yup.string().optional(),
	firstNameNative: yup.string().optional(),
	lastNameFurigana: yup.string().optional(),
	firstNameFurigana: yup.string().optional(),
	timezone: yup.string().optional(),
	countryId: yup.number().optional(),
	language: yup.string().required(i18n.t('users.common.errors.lang_required')),
	companyUuid: yup.string().optional()
})
export type AddAccountFormValues = InferType<typeof schemaAddAccount>
