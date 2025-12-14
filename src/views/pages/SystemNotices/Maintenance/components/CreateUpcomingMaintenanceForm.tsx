import { DatePickerField, TextField } from '@/views/common/components/Fields'
import { Button } from '@standage-jp/digitrad-ui/Control/Buttons/Button'
import dayjs from 'dayjs'
import { X } from 'react-feather'
import { SubmitHandler, useForm } from 'react-hook-form'
import { InferType, object, string, date, number } from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'
import { useTranslation } from 'react-i18next'
import i18n from '@/i18n'
import { SelectField } from '@standage-jp/digitrad-ui/Form/Molecules/SelectField'
import { EVENT_TYPE_OPTIONS } from '../constants'

const schema = object({
	eventTypeId: object({
		value: number().required(),
		label: string().required()
	}).required(i18n.t('system_notices.validation.required')),
	startDate: date().when('eventTypeId', {
		is: (val: { value?: number }) => !!val && val.value === 28,
		then: schema => schema.required(i18n.t('system_notices.validation.required')),
		otherwise: schema => schema.notRequired()
	}),
	duration: string().when('eventTypeId', {
		is: (val: { value?: number }) => !!val.value && (29 === val.value || 28 === val.value),
		then: schema =>
			schema
				.test('is-int', i18n.t('system_notices.validation.duration_int'), value => {
					if (!value) return false
					const n = Number(value)
					return Number.isInteger(n) && n >= 1
				})
				.required(i18n.t('system_notices.validation.required')),
		otherwise: schema => schema.notRequired()
	})
})
export type CreateUpcomingMaintenanceFormValues = InferType<typeof schema>

export const CreateUpcomingMaintenanceForm = ({
	onSubmit,
	onCancel
}: {
	onSubmit: SubmitHandler<CreateUpcomingMaintenanceFormValues>
	onCancel?: () => void
}) => {
	const { t } = useTranslation()
	const { control, handleSubmit, formState, watch } = useForm<CreateUpcomingMaintenanceFormValues>({
		defaultValues: {
			eventTypeId: EVENT_TYPE_OPTIONS[0],
			startDate: undefined,
			duration: undefined
		},
		mode: 'onChange',
		resolver: yupResolver(schema)
	})

	const formEventType = watch('eventTypeId')

	return (
		<div>
			<div className='tw-flex tw-items-center tw-justify-between tw-border-b tw-border-trans-muted tw-px-4 tw-py-5'>
				<h3 className='tw-text-h3 tw-text-primary-strong2'>{t('system_notices.schedule_maintenance')}</h3>
				<button className='tw-flex-shrink-0' onClick={onCancel}>
					<X size={24} className='tw-text-positive-weak' />
				</button>
			</div>
			<form onSubmit={handleSubmit(onSubmit)}>
				<div className='tw-flex tw-flex-col tw-gap-4 tw-px-4 tw-py-6'>
					<SelectField
						name='eventTypeId'
						control={control}
						label={t('system_notices.event_type')}
						placeholder={t('system_notices.event_type')}
						options={EVENT_TYPE_OPTIONS}
						canFilter={false}
						showClearButton={false}
						showCustomInput={false}
						isRequired
					/>
					{formEventType?.value === 28 && (
						<DatePickerField
							name='startDate'
							control={control}
							label={t('system_notices.start_time')}
							placeholder={t('system_notices.start_time')}
							wrapperClassName='[&>.flatpickr-wrapper]:tw-w-full'
							options={{
								static: true,
								dateFormat: 'Y/m/d - H:i',
								enableTime: true,
								minuteIncrement: 1,
								time_24hr: true,
								minDate: dayjs().second(0).millisecond(0).toDate()
							}}
							isRequired
						/>
					)}
					{(formEventType.value === 28 || formEventType.value === 29) && (
						<TextField
							label={t('system_notices.duration')}
							clearIconAble={false}
							placeholder={t('system_notices.duration')}
							control={control}
							name='duration'
							type='number'
							customIcon={<span className='tw-text-base tw-text-primary-strong2'>{t('system_notices.minutes')}</span>}
							isRequired
						/>
					)}
				</div>
				<div className='tw-flex tw-justify-end tw-gap-2 tw-border-t tw-border-trans-muted tw-p-4'>
					{onCancel && (
						<Button type='button' outline size='lg' onClick={onCancel}>
							{t('common.cancel')}
						</Button>
					)}
					<Button isLoading={formState.isSubmitting} disabled={!formState.isValid} size='lg' type='submit'>
						{t('common.create')}
					</Button>
				</div>
			</form>
		</div>
	)
}
