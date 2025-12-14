import { FC, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import dayjs from 'dayjs'
import { DateRangePicker } from '@standage-jp/digitrad-ui/Atoms/DateRangePicker'
import { commonHelper } from '@/utilities'
import { UserFilterMenu } from '@/views/pages/Users/hooks/useGetFilterControlOptions'
import { FilterComponentProps } from '@standage-jp/digitrad-ui/Control/FilterMenu'

const DateRangeFilter: FC<FilterComponentProps<UserFilterMenu, 'joinCompanyDate'>> = ({
	selectedValues,
	onValueChange
}) => {
	const { t } = useTranslation()

	const values = useMemo(() => {
		const [start, end] = (selectedValues?.[0] ?? '').split('|')
		return [
			start && dayjs(start).isValid() ? dayjs(start).toDate() : '',
			end && dayjs(end).isValid() ? dayjs(end).toDate() : ''
		]
	}, [selectedValues])

	const handleOnChange = ([startDate, endDate]: (string | number | Date)[]) => {
		if (startDate || endDate) {
			onValueChange([`${startDate ?? ''}|${endDate ?? ''}`])
		} else {
			onValueChange([])
		}
	}

	return (
		<div className='tw-px-6 tw-py-4'>
			<DateRangePicker
				displayType='double'
				value={values}
				onChange={handleOnChange}
				configPickerProps={[
					{
						placeholder: t('join.filter.from_date'),
						options: {
							static: true
						}
					},
					{
						placeholder: t('join.filter.to_date'),
						options: {
							static: true
						}
					}
				]}
			/>
		</div>
	)
}

export default DateRangeFilter

export const DateRangeDisplayData = ({ displayData = [] }: { displayData: string[] }) => {
	const { t } = useTranslation()

	const [from, to] = (displayData?.[0] ?? '').split('|')

	const fromDate = commonHelper.formatDate(from)
	const toDate = commonHelper.formatDate(to)

	const className = 'tw-text-primary-strong2 tw-flex-1 tw-text-nowrap tw-line-clamp-1'
	if (fromDate && !toDate) {
		return (
			<span className={className}>
				{t('join.filter.since')} {fromDate}
			</span>
		)
	}
	if (!fromDate && toDate) {
		return (
			<span className={className}>
				{t('join.filter.until')} {toDate}
			</span>
		)
	}
	return (
		<span className={className}>
			{t('join.filter.on')}, {fromDate} ... {toDate}
		</span>
	)
}
