import { ISelectOption } from '@/models'
import { CSSProperties, useMemo } from 'react'
import { ChevronDown, ChevronUp } from 'react-feather'
import { Control, FieldPath, FieldValues, useController } from 'react-hook-form'
import Select, { GroupBase, NoticeProps, Props, PropsValue } from 'react-select'
import Spinner from '@standage-jp/digitrad-ui/Atoms/Spinner'

interface ISelectFieldProps<
	TFormValues extends FieldValues = FieldValues,
	TPath extends FieldPath<TFormValues> = FieldPath<TFormValues>,
	Option = ISelectOption,
	IsMulti extends boolean = boolean,
	Group extends GroupBase<Option> = GroupBase<Option>
> extends Props<Option, IsMulti, Group> {
	control: Control<TFormValues>
	name: TPath
	placeholder?: string
	label?: string
	isRequired?: boolean
	isDisabled?: boolean
	isLoading?: boolean
	isClearable?: boolean
	isInDialog?: boolean
}

const LoadingMessage = (props: NoticeProps<ISelectOption, false>) => {
	return (
		<div
			{...props.innerProps}
			className='tw-flex tw-items-center tw-justify-center'
			style={props.getStyles('loadingMessage', props) as CSSProperties}
		>
			<Spinner type='feather' size='md' color='#F8951D' />
		</div>
	)
}
export const SelectField = <TFormValues extends FieldValues, TPath extends FieldPath<TFormValues>>({
	control,
	name,
	...props
}: ISelectFieldProps<TFormValues, TPath>) => {
	const {
		field: { onChange, value, ref },
		fieldState: { error }
	} = useController({
		control,
		name
	})

	const {
		formatOptionLabel,
		className,
		onInputChange,
		isLoading,
		options,
		placeholder,
		isDisabled,
		label,
		isRequired,
		isClearable,
		isMulti,
		menuPortalTarget = document.querySelector('body'),
		isInDialog,
		styles,
		...config
	} = props

	const modalFrameMarging: number = 16

	const fieldValue = useMemo(() => {
		if (isMulti) {
			return options?.filter(option => {
				if ('options' in option || !Array.isArray(value)) return false
				return value?.includes(option.value)
			})
		}
		return options?.find(option => {
			if ('options' in option) return false
			return option.value == value
		})
	}, [isMulti, options, value])

	const getModalFramePosition = () => {
		const element = document.getElementById('feature-modal-frame')
		if (element) {
			const rect = element.getBoundingClientRect()
			return {
				left: rect.left,
				top: rect.top
			}
		}

		return { left: 0, top: 0 }
	}

	return (
		<div className='tw-flex-1'>
			{label && (
				<label className={`tw-text-base tw-text-positive-strong`}>
					{label}
					{isRequired && <span className='tw-text-base tw-text-danger-strong1'>*</span>}
				</label>
			)}
			<Select
				isClearable={isClearable}
				isMulti={isMulti}
				value={fieldValue as PropsValue<ISelectOption>}
				menuPortalTarget={isInDialog ? null : menuPortalTarget}
				menuPosition='fixed'
				menuShouldScrollIntoView={false}
				onInputChange={onInputChange}
				isLoading={isLoading}
				className={`${className} ${error ? 'tw-rounded-[4px] tw-border-[1px] tw-border-danger-strong1 tw-bg-input-background-danger' : ''} `}
				isDisabled={isDisabled}
				hideSelectedOptions={false}
				onChange={option => {
					if (isMulti) {
						onChange(Array.isArray(option) ? option.map(opt => opt.value) : [])
					} else if (option && 'value' in option) {
						onChange(option.value)
					}
				}}
				placeholder={placeholder}
				options={options}
				formatOptionLabel={formatOptionLabel}
				ref={ref}
				components={{
					LoadingMessage,
					LoadingIndicator: () => null,
					IndicatorSeparator: () => null,
					DropdownIndicator: props => {
						if (isLoading) {
							return (
								<span className='tw-mr-2 tw-size-4 tw-overflow-hidden'>
									<Spinner type='feather' color='currentColor' />
								</span>
							)
						}
						if (!isMulti) {
							return (
								<span className='tw-mr-2'>{props.isFocused ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</span>
							)
						}
						return null
					}
				}}
				styles={{
					...styles,
					control: (provided, state) => ({
						...provided,
						boxShadow: state.isFocused ? '0px 0px 0px 4px rgba(252, 202, 142, 0.50)' : 'none',
						borderColor: '#cbd0d6',
						outline: 'none',
						borderRadius: 5,
						overflow: 'visible',
						color: '#0F1824B3',
						maxHeight: 160,
						fontSize: 15,
						':hover': {
							borderColor: '#cbd0d6',
							boxShadow: '0px 0px 0px 4px rgba(252, 202, 142, 0.50)'
						},
						...styles?.control?.(provided, state)
					}),
					menu: (provided, state) => ({
						...provided,
						borderRadius: 6,
						...styles?.menu?.(provided, state)
					}),
					menuPortal: (provided, state) => ({
						...provided,
						...(isInDialog
							? {
									left: provided.left ? Number(provided.left) - modalFrameMarging : undefined,
									top: provided.top
										? Number(provided.top) - (getModalFramePosition().top + modalFrameMarging)
										: undefined
								}
							: {}),
						...styles?.menuPortal?.(provided, state)
					}),
					option: (provided, state) => ({
						...provided,
						backgroundColor: state.isSelected ? '#F8951D33' : state.isFocused ? '#6C7D930F' : 'unset',
						color: state.isSelected || state.isFocused ? '#010913' : '#0f1824B3',
						cursor: 'pointer',
						'&:active': {
							backgroundColor: '#F8951D33'
						},
						...styles?.option?.(provided, state)
					}),
					placeholder: provided => ({
						...provided,
						color: '#B265008C'
					}),
					valueContainer: (provided, state) => ({
						...provided,
						...styles?.valueContainer?.(provided, state)
					}),
					singleValue: (provided, state) => ({
						...provided,
						color: '#0F1824B3',
						...styles?.singleValue?.(provided, state)
					}),
					multiValue: styles => {
						return {
							...styles,
							borderRadius: 5,
							backgroundColor: '#EEAD2B'
						}
					},
					multiValueLabel: styles => ({
						...styles,
						color: '#FFFFFF',
						fontSize: 13
					}),
					multiValueRemove: styles => ({
						...styles,
						color: '#FFFFFF',
						padding: 0,
						marginRight: 3,
						':hover': {
							backgroundColor: 'unset'
						}
					}),
					indicatorsContainer: (provided, state) => ({
						...provided,
						color: '#0F1824B3',
						padding: state.isMulti ? '8px' : 'unset',
						...styles?.indicatorsContainer?.(provided, state)
					}),
					clearIndicator: provided => ({
						...provided,
						padding: 0,
						fontSize: 10,
						cursor: 'pointer'
					})
				}}
				{...config}
			/>
			{error && <div className='tw-my-1.5 tw-text-base tw-text-danger-strong2'>{error.message}</div>}
		</div>
	)
}
