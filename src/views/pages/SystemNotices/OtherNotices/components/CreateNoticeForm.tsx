import { Button } from '@standage-jp/digitrad-ui/Control/Buttons/Button'
import { SelectField } from '@standage-jp/digitrad-ui/Form/Molecules/SelectField'
import { RichTextField } from '@standage-jp/digitrad-ui/Form/Molecules/RichTextField'
import { X } from 'react-feather'
import { DefaultValues, SubmitHandler, useForm } from 'react-hook-form'
import { InferType, object, string } from 'yup'
import { PRIORITY_OPTIONS, TOPIC_TO_TEXT_MAP } from '../constants'
import { yupResolver } from '@hookform/resolvers/yup'
import { useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import i18n from '@/i18n'

const schema = object({
	topic: object({
		value: string().required(),
		label: string().required()
	}).required(i18n.t('system_notices.validation.required')),
	message: string().trim().required(i18n.t('system_notices.validation.required')),
	priority: object({
		value: string().required(),
		label: string().required()
	}).required(i18n.t('system_notices.validation.required'))
})
export type CreateNoticeFormValues = InferType<typeof schema>

export const CreateNoticeForm = ({
	preSelectTopic,
	onSubmit,
	onCancel,
	initialValues
}: {
	preSelectTopic?: string
	onSubmit: SubmitHandler<CreateNoticeFormValues>
	onCancel?: () => void
	initialValues?: DefaultValues<CreateNoticeFormValues>
}) => {
	const { t } = useTranslation()

	const appTopicOptions = useMemo(() => {
		return Object.keys(TOPIC_TO_TEXT_MAP).map(topic => {
			return {
				label: t(TOPIC_TO_TEXT_MAP[topic]),
				value: topic
			}
		})
	}, [t])

	const { control, handleSubmit, formState, reset, watch } = useForm<CreateNoticeFormValues>({
		defaultValues: {
			topic: appTopicOptions.find(item => item.value === preSelectTopic) ?? appTopicOptions[0],
			message: '',
			priority: PRIORITY_OPTIONS[0]
		},
		mode: 'onChange',
		resolver: yupResolver(schema)
	})

	const isEditting = useMemo(() => !!initialValues, [initialValues])
	const formPriority = watch('priority')

	useEffect(() => {
		if (initialValues) {
			reset(initialValues)
		}
	}, [initialValues, reset])

	return (
		<form onSubmit={handleSubmit(onSubmit)} className='tw-flex tw-flex-col tw-overflow-hidden'>
			<div className='tw-flex tw-items-center tw-justify-between tw-border-b tw-border-trans-muted tw-px-4 tw-py-5'>
				<h3 className='tw-text-h3 tw-text-primary-strong2'>{t('system_notices.new_notice')}</h3>
				<button className='tw-flex-shrink-0' type='button' onClick={onCancel}>
					<X size={24} className='tw-text-positive-weak' />
				</button>
			</div>
			<div className='tw-flex tw-flex-col tw-gap-4 tw-overflow-auto tw-px-4 tw-py-6'>
				<SelectField
					options={appTopicOptions}
					name='topic'
					control={control}
					label={t('system_notices.choice_of_app')}
					showClearButton={false}
					showCustomInput={false}
					canFilter={false}
					isRequired
					disable={isEditting}
					placeholder={t('system_notices.choice_of_app')}
				/>
				<SelectField
					options={PRIORITY_OPTIONS}
					name='priority'
					control={control}
					disable={isEditting}
					label={t('system_notices.priority')}
					showClearButton={false}
					showCustomInput={false}
					canFilter={false}
					isRequired
					placeholder={t('system_notices.priority')}
				/>
				<RichTextField
					isRequired
					label={t('system_notices.notice_message')}
					name='message'
					placeholder={t('system_notices.notice_message')}
					control={control}
				/>
				{formPriority?.value && (
					<div className='tw-rounded tw-bg-light-bs1 tw-p-4'>
						<p className='tw-whitespace-pre-line tw-text-lg tw-text-warning-strong1'>
							{t(`system_notices.edit_warning_${formPriority.value.toLowerCase()}`)}
						</p>
					</div>
				)}
			</div>
			<div className='tw-flex tw-justify-end tw-gap-2 tw-border-t tw-border-trans-muted tw-p-4'>
				{onCancel && (
					<Button type='button' outline size='lg' onClick={onCancel}>
						{t('common.cancel')}
					</Button>
				)}
				<Button
					isLoading={formState.isSubmitting}
					disabled={!formState.isValid || !formState.isDirty}
					size='lg'
					type='submit'
				>
					{isEditting ? t('common.edit') : t('common.create')}
				</Button>
			</div>
		</form>
	)
}
