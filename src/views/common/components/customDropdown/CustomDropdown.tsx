import { ReactNode } from 'react'
import Select, { InputActionMeta, MenuPosition, ActionMeta, PropsValue, MenuPlacement } from 'react-select'
import { ChevronDown } from 'react-feather'
import './style.scss'
import { DropdownOption } from '@standage-jp/digitrad-ui'

interface CustomDropdownProps {
	options: Array<DropdownOption>
	defaultValue?: PropsValue<DropdownOption>
	value?: number | number[]
	inputValue?: string
	name?: string
	label?: string
	isRequired?: boolean
	onChange?: (newValue: number | number[], actionMeta: ActionMeta<DropdownOption>) => void
	onKeyDown?: (e: React.KeyboardEvent) => void
	onInputChange?: (inputValue: string, actionMeta: InputActionMeta) => void
	formatOptionLabel?: (value: DropdownOption) => ReactNode
	isSearchable?: boolean
	error?: string
	placeholder?: string
	isMulti?: boolean
	isClearable?: boolean
	isOptionDisabled?: () => boolean
	maxHeight?: number | string
	menuIsOpen?: boolean
	openMenuOnClick?: boolean
	menuPosition?: MenuPosition
	menuPlacement?: MenuPlacement
	onBlur?: () => void
}

const CustomDropdown = (props: CustomDropdownProps) => {
	const {
		options,
		defaultValue,
		name = '',
		label = '',
		value,
		inputValue,
		isRequired = false,
		onChange,
		formatOptionLabel,
		isSearchable = false,
		error,
		placeholder = 'Select',
		isMulti = false,
		isClearable = false,
		isOptionDisabled,
		maxHeight = 'unset',
		menuIsOpen,
		openMenuOnClick,
		menuPosition = 'absolute',
		onBlur,
		menuPlacement = 'bottom'
	} = props

	const getDropdownValue = () => {
		if (isMulti && Array.isArray(value)) {
			return options.filter(option => value.includes(Number(option.value)))
		}
		if (!isMulti && typeof value === 'number') {
			return options.find(option => option.value === value.toString()) || null
		}
		return isMulti ? [] : null
	}

	return (
		<>
			{label && (
				<label className='tw-text-base tw-text-positive-strong'>
					{label}
					{isRequired && <span className='tw-text-base tw-text-danger-strong1'>*</span>}
				</label>
			)}
			<Select
				menuPosition={menuPosition}
				menuPlacement={menuPlacement}
				isMulti={isMulti}
				className='tw-rounded'
				theme={theme => ({
					...theme,
					colors: {
						...theme.colors,
						neutral80: '#0f1824B3'
					}
				})}
				styles={{
					control: (provided, state) => ({
						...provided,
						boxShadow: state.isFocused ? '0px 0px 0px 4px rgba(252, 202, 142, 0.50)' : 'none',
						borderColor: '#cbd0d6',
						outline: 'none',
						borderRadius: 5,
						overflow: 'auto',
						maxHeight: 160,
						fontSize: 15,
						':hover': {
							borderColor: '#cbd0d6',
							boxShadow: '0px 0px 0px 4px rgba(252, 202, 142, 0.50)'
						}
					}),
					menu: provided => ({
						...provided,
						borderRadius: 6
					}),
					option: (provided, state) => ({
						...provided,
						backgroundColor:
							!formatOptionLabel && state.isSelected ? '#F8951D20' : state.isFocused ? '#6C7D930F' : 'unset',
						color: state.isSelected || state.isFocused ? '#010913' : '#0f1824B3',
						cursor: 'pointer',
						'&:active': {
							backgroundColor: '#F8951D20'
						}
					}),
					placeholder: provided => ({
						...provided,
						color: '#B265008C'
					}),
					multiValue: styles => ({
						...styles,
						borderRadius: 2,
						backgroundColor: '#eead2b'
					}),
					multiValueLabel: styles => ({
						...styles,
						color: '#ffffff',
						fontSize: 13
					}),
					multiValueRemove: styles => ({
						...styles,
						color: '#ffffff',
						padding: 0,
						marginRight: 3,
						':hover': {
							backgroundColor: 'unset'
						}
					})
				}}
				name={name}
				onChange={(selected, actionMeta) => {
					if (!onChange) return
					if (isMulti && Array.isArray(selected)) {
						onChange(
							selected?.map(option => option.value),
							actionMeta
						)
						return
					}
					if (!Array.isArray(selected) && selected && 'value' in selected) {
						onChange(Number(selected.value), actionMeta)
					}
				}}
				value={getDropdownValue()}
				options={options}
				formatOptionLabel={formatOptionLabel}
				defaultValue={defaultValue}
				components={{
					IndicatorSeparator: () => null,
					DropdownIndicator: props =>
						props.isMulti ? null : (
							<span className='tw-mr-2'>
								<ChevronDown color='#0F1824B3' size={16} />
							</span>
						)
				}}
				isSearchable={isSearchable}
				isClearable={isClearable}
				inputValue={inputValue}
				placeholder={isMulti ? '' : placeholder}
				noOptionsMessage={() => null}
				isOptionDisabled={isOptionDisabled}
				hideSelectedOptions={false}
				openMenuOnClick={openMenuOnClick}
				maxMenuHeight={typeof maxHeight !== 'string' ? maxHeight : 160}
				menuIsOpen={menuIsOpen}
				onBlur={onBlur ? () => onBlur() : undefined}
			/>
			{error && <div className='tw-my-1.5 tw-text-base tw-text-danger-strong2'>{error}</div>}
		</>
	)
}

export default CustomDropdown
