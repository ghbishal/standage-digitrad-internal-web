import i18n from '@/i18n'
import { InferType, number, object, string, array, boolean, mixed } from 'yup'
import { REGEX } from '@/utilities'

export const schemaAddArticle = object({
	title: string()
		.required(i18n.t('article.add.form.title.validation.required'))
		.max(100, i18n.t('article.add.form.title.validation.max')),
	content: string().required(i18n.t('article.add.form.content.validation.required')),
	langId: object({
		value: number().required(i18n.t('article.add.setting.language.validation.required')),
		label: string().required(i18n.t('article.add.setting.language.validation.required'))
	})
		.default(undefined)
		.required(i18n.t('article.add.setting.language.validation.required')),
	tags: array()
		.of(
			object().shape({
				value: number().required(i18n.t('article.add.setting.tag.validation.invalid')),
				label: string().required(i18n.t('article.add.setting.tag.validation.invalid')),
				component: mixed()
			})
		)
		.min(1, i18n.t('article.add.setting.tag.validation.min'))
		.required(i18n.t('article.add.setting.tag.validation.min')),
	draft: boolean().required(),
	tempFilesToAdd: array()
		.optional()
		.of(
			object().shape({
				sid: string().required(),
				name: string().required(),
				size: number().required(),
				mime: string().required()
			})
		),
	filesToDelete: array().of(string().required()).optional()
})
export type AddArticleFormValues = InferType<typeof schemaAddArticle>

export const schemaEditTag = object({
	name: string()
		.matches(REGEX.ALPHANUMERIC_WITH_SPACES, i18n.t('article.edit_tag.validation.name.alphanumeric_space'))
		.required(i18n.t('article.edit_tag.validation.name.required'))
		.max(50, i18n.t('article.edit_tag.validation.name.max_length')),
	description: string()
		.optional()
		.test(
			'is-alphanumeric',
			i18n.t('article.edit_tag.validation.description.alphanumeric_space'),
			value => !value || REGEX.ALPHANUMERIC_WITH_SPACES.test(value)
		)
		.max(100, i18n.t('article.edit_tag.validation.description.max_length')),
	translations: array()
		.optional()
		.of(
			object({
				languageId: number().required(),
				name: string()
					.max(50, i18n.t('article.edit_tag.validation.name.max_length'))
					.test('conditional-required', i18n.t('article.edit_tag.validation.name.required'), (value, context) => {
						const description = context.parent.description
						if (description) {
							return !!value // Required if description is present
						}
						return true
					}),
				description: string()
					.optional()
					.max(100, i18n.t('article.edit_tag.validation.description.max_length'))
					.test(
						'conditional-required',
						i18n.t('article.edit_tag.validation.description.required_name'),
						(value, context) => {
							const name = context.parent.name
							if (!name) {
								return !value
							}
							return true
						}
					)
			})
		)
})
export type UpdateTagFormValues = InferType<typeof schemaEditTag>

export const tagSchema = string()
	.matches(REGEX.ALPHANUMERIC_WITH_SPACES, i18n.t('article.add.setting.tag.validation.alphanumeric_space'))
	.required()
	.max(50, i18n.t('article.add.setting.tag.validation.max_length'))
