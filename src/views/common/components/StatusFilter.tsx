import { FC, useMemo } from 'react'
import { ScrollArea, ScrollBar } from '@standage-jp/digitrad-ui/shadcnUI/scroll-area'
import { Checkbox } from '@standage-jp/digitrad-ui/Control/Checkbox'
import { UserFilterMenu } from '@/views/pages/Users/hooks/useGetFilterControlOptions'
import { FilterComponentProps } from '@standage-jp/digitrad-ui/Control/FilterMenu'
import { CompanyFilterMenu } from '@/views/pages/Company/hooks/useGetFilterControlOptions'

export interface IStatusDataItem {
	id: string
	title: string
}

export interface IStatusItem {
	id: string
	title: string
}

export interface IStatusFilterItem {
	type: string
	statuses: IStatusItem[]
}

export interface IStatusFilterProps {
	data: IStatusFilterItem[]
	selectedIds: string[]
	onSelect: (id: string) => void
}

export const StatusFilterDisplay = ({ displayData = [] }: { displayData: IStatusDataItem[] }) => {
	return (
		<span className='tw-flex tw-items-center tw-gap-1'>
			<span className='tw-line-clamp-1 tw-text-primary-strong2'>
				{displayData
					.slice(0, 2)
					.map(({ title }) => title)
					.join(',')}
			</span>
		</span>
	)
}

const StatusFilter: FC<
	FilterComponentProps<UserFilterMenu, 'status'> | FilterComponentProps<CompanyFilterMenu, 'status'>
> = ({ data, selectedValues, onValueChange }) => {
	const selectedIdHashMap = useMemo(() => new Set(selectedValues), [selectedValues])

	return (
		<ScrollArea className='tw-py-1'>
			<div className='tw-flex tw-max-h-[240px] tw-flex-col tw-gap-1'>
				{data.map(({ type, statuses = [] }) => {
					if (statuses.length === 0) return null
					return (
						<div className='tw-mx-3 tw-rounded-[8px] tw-bg-option-hover tw-p-3' key={type}>
							<h3 className='tw-mb-2 tw-text-h3 tw-text-primary-strong1'>{type}</h3>
							<div className='tw-flex tw-flex-col tw-gap-2'>
								{statuses.map(({ id, title }) => (
									<label className='tw-ml-4 tw-flex tw-cursor-pointer tw-select-none tw-items-center tw-gap-2' key={id}>
										<Checkbox checked={selectedIdHashMap.has(id)} onChange={() => onValueChange([id])} />
										<span className='tw-text-base'>{title}</span>
									</label>
								))}
							</div>
						</div>
					)
				})}
			</div>
			<ScrollBar orientation='vertical' />
		</ScrollArea>
	)
}

StatusFilter.displayName = 'StatusFilter'
export default StatusFilter
