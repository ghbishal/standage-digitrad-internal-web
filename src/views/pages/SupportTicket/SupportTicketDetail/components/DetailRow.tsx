import { FC } from 'react'
import { DEFAULT_EMPTY_STRING } from '@/utilities'

interface DetailRowProps {
	label: string
	value: string | string[]
	valueClassName?: string
}

const DetailRow: FC<DetailRowProps> = ({ label, value, valueClassName = '' }) => {
	const spanClassName = `tw-text-md tw-rounded-[5px] tw-px-1.5 tw-py-[3px] ${valueClassName}`

	const renderContent = () => {
		if (Array.isArray(value) && value.length > 0) {
			return value.map((item, index) => (
				<span key={index} className={spanClassName}>
					{item}
				</span>
			))
		}

		if (typeof value === 'string' && value !== DEFAULT_EMPTY_STRING) {
			return <span className={spanClassName}>{value}</span>
		}

		return <span className='tw-text-md tw-text-positive-normal'>{value}</span>
	}

	return (
		<div className='tw-grid tw-grid-cols-[100px,1fr] tw-items-center tw-gap-x-4'>
			<label className='tw-text-md tw-text-right'>{label}:</label>
			<div className='tw-flex tw-flex-wrap tw-gap-2'>{renderContent()}</div>
		</div>
	)
}

export default DetailRow
