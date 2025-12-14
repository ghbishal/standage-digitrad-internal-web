import { useCallback, useMemo, useRef, useState } from 'react'
import { FieldValues, FieldPath, Control, useController } from 'react-hook-form'
import classNames from 'classnames'
import { DatePicker, DatePickerProps } from '@standage-jp/digitrad-ui/Atoms/DatePicker'
import ConfirmationModal from '@/views/pages/SupportTicket/SupportTicketDetail/components/ConfirmationModal'
import { useTranslation } from 'react-i18next'
import dayjs from 'dayjs'
interface DatePickerFieldProps<
	TFormValues extends FieldValues = FieldValues,
	TPath extends FieldPath<TFormValues> = FieldPath<TFormValues>
> extends Omit<DatePickerProps, 'inputWrapperProps' | 'onClear' | 'onChange' | 'value'> {
	control: Control<TFormValues>
	name: TPath
	hidden?: boolean
	label?: string
	isRequired?: boolean
	displayDefault?: boolean
	clearable?: boolean
	confirmable?: boolean
	confirmMsg?: string
}

export const DatePickerField = <TFormValues extends FieldValues, TPath extends FieldPath<TFormValues>>({
	name,
	control,
	label,
	options = {},
	displayDefault,
	className,
	hidden,
	disabled,
	wrapperClassName,
	placeholder,
	clearable,
	confirmable = false,
	confirmMsg = '',
	size,
	isRequired,
	...props
}: DatePickerFieldProps<TFormValues, TPath>) => {
	const {
		field: { onChange: onChangeValue, value, ref },
		fieldState: { error }
	} = useController({
		control,
		name
	})
	const { t } = useTranslation()
	const oldValueRef = useRef<Date | Date[] | null>(null)
	const [showConfirmModal, setShowConfirmModal] = useState(false)
	const [valueConfirm, setValueConfirm] = useState<Date[]>([])

	const onConfirmClose = useCallback(() => {
		onChangeValue(oldValueRef.current)
		setShowConfirmModal(false)
	}, [onChangeValue])

	const onConfirm = useCallback(() => {
		setShowConfirmModal(false)
		if (options?.mode === 'multiple' || options?.mode === 'range') {
			onChangeValue(valueConfirm)
		} else {
			onChangeValue(valueConfirm[0])
		}
	}, [onChangeValue, options?.mode, valueConfirm])

	const confirmMessage = useMemo(() => {
		if (showConfirmModal && confirmMsg) {
			return t(confirmMsg, { time: dayjs(valueConfirm[0]).format('YYYY/MM/DD HH:mm') })
		}
		return t('warning.confirm_modal.change_description')
	}, [confirmMsg, t, valueConfirm, showConfirmModal])

	const handleFieldChange = useCallback(
		(dates: Date[]) => {
			oldValueRef.current = value
			if (options?.mode === 'multiple' || options?.mode === 'range') {
				onChangeValue(dates)
			} else {
				onChangeValue(dates[0])
			}
		},
		[onChangeValue, options?.mode, value]
	)

	const handleFieldClose = useCallback(
		(dates: Date[]) => {
			if (confirmable && (!oldValueRef.current || dates[0].toString() !== oldValueRef.current.toString())) {
				setValueConfirm(dates)
				setShowConfirmModal(true)
				return
			}
		},
		[confirmable]
	)

	return (
		<>
			<DatePicker
				ref={ref}
				value={value}
				inputWrapperProps={{
					label,
					error: error?.message,
					isRequired
				}}
				name={name}
				wrapperClassName={classNames(wrapperClassName, hidden && 'tw-hidden')}
				onChange={handleFieldChange}
				onClose={handleFieldClose}
				onClear={clearable ? () => onChangeValue(null) : undefined}
				placeholder={placeholder}
				className={className}
				disabled={disabled}
				size={size}
				options={{
					onOpen: () => {
						if (!value && !!displayDefault) {
							onChangeValue(dayjs().startOf('day').format('YYYY-MM-DD 00:00'))
						}
					},
					...options
				}}
				{...props}
			/>

			{!!confirmable && showConfirmModal && (
				<ConfirmationModal
					isOpen={showConfirmModal}
					onClose={() => {
						onConfirmClose()
					}}
					onConfirm={onConfirm}
					title={t('common.warning')}
					message={confirmMessage}
					confirmText={t('common.confirm')}
					cancelText={t('common.cancel')}
					width={400}
				/>
			)}
		</>
	)
}
