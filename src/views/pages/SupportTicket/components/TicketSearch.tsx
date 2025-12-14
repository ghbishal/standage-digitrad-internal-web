import React, { FC, useCallback, useMemo, useState, useEffect } from 'react'
import { InputSearch } from '@standage-jp/digitrad-ui/Form/Inputs/InputSearch'
import { DropdownOption } from '@standage-jp/digitrad-ui'
import { ItemsFilter, UserFilter } from '../components/TIcketTableFilterItems'
import { useTranslation } from 'react-i18next'
import { useGetTicketFilterControlOptions } from '../hooks/useGetTicketFilterControlOptions'
import { Checkbox } from '@standage-jp/digitrad-ui/Control/Checkbox'
import * as Yup from 'yup'
import { REGEX, useSearch } from '@/utilities'
import { useTicketTableStore } from '../store/state'
import { TGetTicketsTableQuery } from '@/models'
import { FilterMenu, FilterMenuData, FilterMenuFilterComps } from '@standage-jp/digitrad-ui/Control/FilterMenu'
import { useManagePresetFilter } from '@/utilities/hooks/useManagePresetFilter'
import { omit } from 'lodash'
const FILTER_KEYS = [
	'projectIds',
	'ticketTypeIds',
	'statusIds',
	'priorityIds',
	'requesters',
	'assignees',
	'otherMembers'
] satisfies (keyof TGetTicketsTableQuery)[]

export type TicketFilterMenu = {
	['projectIds']: {
		value: string
		data: { label: string; value: string }[]
	}
	['ticketTypeIds']: {
		value: string
		data: { label: string; value: string }[]
	}
	['statusIds']: {
		value: string
		data: { label: string; value: string }[]
	}
	['priorityIds']: {
		value: string
		data: { label: string; value: string }[]
	}
	['requesters']: {
		value: string
		data: { label: string; value: string }[]
	}
	['assignees']: {
		value: string
		data: { label: string; value: string }[]
	}
	['otherMembers']: {
		value: string
		data: { label: string; value: string }[]
	}
}

const TicketSearch: FC = () => {
	const { t, i18n } = useTranslation()

	const { defaultTableQuery, setDefaultTableQuery } = useTicketTableStore()
	const { query, setQuery } = useSearch({
		defaultValues: defaultTableQuery,
		onSetQuery: newQuery => {
			setDefaultTableQuery(newQuery)
		}
	})

	const { ticketSearchFilterControlOptions = [] } = useGetTicketFilterControlOptions()
	const { presets, setPresets } = useManagePresetFilter<TicketFilterMenu>({ topic: 'GLOBAL_TICKET_FILTER' })

	const [error, setError] = useState<string | null>(null)

	const [searchType, setSearchType] = useState<TGetTicketsTableQuery['searchType']>('title')
	const [searchText, setSearchText] = useState<TGetTicketsTableQuery['searchText']>('')

	useEffect(() => {
		/**
		 * Making sure they only update when the query changes
		 */
		if (searchType !== query.searchType) setSearchType(query.searchType)
		if (searchText !== query.searchText) setSearchText(query.searchText)
	}, [searchText, searchType, query.searchText, query.searchType])

	const searchOptions: DropdownOption[] = useMemo(
		() => [
			{ label: t('ticket.filter.options.ticket_id'), value: 'encodedTicketId', name: 'encodedTicketId' },
			{ label: t('ticket.filter.options.title'), value: 'title', name: 'title' }
		],
		[t]
	)

	const filterValues = useMemo<FilterMenuData<TicketFilterMenu>['data']>(() => {
		const filterData: FilterMenuData<TicketFilterMenu>['data'] = []

		FILTER_KEYS.forEach((key: keyof TicketFilterMenu) => {
			const value = query[key]
			let normalizedValue: (string | number | true)[] = []
			if (Array.isArray(value)) {
				normalizedValue = value
			} else if (value) {
				normalizedValue = [value]
			}

			if (normalizedValue.length > 0) {
				filterData.push({
					key: key,
					value: normalizedValue as string[],
					isExcluded: 0,
					matchMode: 'OR'
				})
			}
		})
		return filterData
	}, [query])

	/**
	 * Handles filter changes from the FilterMenu component.
	 * @param filter The filter data from FilterMenu.
	 */
	const onEmitFilter = useCallback(
		(filter: FilterMenuData<TicketFilterMenu>) => {
			const newQuery = { ...query }
			const data = filter.data
			const result = data.reduce((acc, item) => {
				acc[item.key] = item.value
				return acc
			}, {} as any)
			FILTER_KEYS.forEach((key: keyof TicketFilterMenu) => {
				newQuery[key] = result[key] && Array.isArray(result[key]) ? result[key] : []
			})

			setQuery(newQuery)
			setTimeout(() => {
				/**
				 * Work around to clear up filters when the user clears the search
				 */
				setDefaultTableQuery(newQuery)
			})
		},
		[query, setDefaultTableQuery, setQuery]
	)

	const onCheckboxChange = useCallback(
		(event: React.ChangeEvent<HTMLInputElement>) => {
			setQuery({
				...query,
				isParticipating: event.target.checked
			})
		},
		[query, setQuery]
	)

	const onEmitSearch = useCallback(
		async ({ search, filter }: { search: string; filter?: DropdownOption }) => {
			try {
				const type = filter?.value
				const data = search.trim()
				if (type === 'encodedTicketId') {
					await Yup.string()
						.matches(REGEX.ENCODED_TICKET, t('ticket.filter.invalid_ticket_id'))
						.nullable()
						.validate(data)
				}
				if (type === 'title') {
					await Yup.string().nullable().validate(data)
				}
				setError(null)
				setQuery({
					...query,
					searchText: data,
					searchType: type
				})
			} catch (err) {
				if (err instanceof Yup.ValidationError) {
					setError(err.message)
				}
			}
		},
		[query, setQuery, t]
	)

	const filterComps = useMemo(() => {
		return {
			['projectIds']: ItemsFilter as unknown as FilterMenuFilterComps<TicketFilterMenu>['projectIds'],
			['ticketTypeIds']: ItemsFilter as unknown as FilterMenuFilterComps<TicketFilterMenu>['ticketTypeIds'],
			['statusIds']: ItemsFilter as unknown as FilterMenuFilterComps<TicketFilterMenu>['statusIds'],
			['priorityIds']: ItemsFilter as unknown as FilterMenuFilterComps<TicketFilterMenu>['priorityIds'],
			['requesters']: UserFilter as unknown as FilterMenuFilterComps<TicketFilterMenu>['requesters'],
			['assignees']: UserFilter as unknown as FilterMenuFilterComps<TicketFilterMenu>['assignees'],
			['otherMembers']: UserFilter as unknown as FilterMenuFilterComps<TicketFilterMenu>['otherMembers']
		}
	}, [])

	return (
		<>
			<div className='tw-flex tw-justify-between'>
				<div className='tw-flex tw-w-full tw-flex-wrap tw-gap-2'>
					<FilterMenu
						options={ticketSearchFilterControlOptions}
						filterComps={filterComps}
						presets={presets}
						data={filterValues}
						content={{
							style: { width: '22.5rem' }
						}}
						onPresetChange={data => {
							// Filter out 'preset' items with no data
							const filteredData = data.filter(d => d.id !== 'preset' || d.data.length > 0)
							// Omit the 'status' property from each item
							const newData = filteredData.map(d => omit(d, 'status'))
							setPresets(newData)
						}}
						onFilterChange={onEmitFilter}
					/>
					<div className='tw-min-w-60 tw-flex-1'>
						<InputSearch
							key={i18n.language}
							dropdownContentHeight={70}
							value={searchText}
							placeholder={t('ticket.filter.search_placeholder')}
							optionValue={searchType}
							options={searchOptions}
							onEmitSearch={onEmitSearch}
							debounce={700}
						/>
					</div>
				</div>
			</div>
			{/* The div controls the range of the checked label of the checkbox. */}
			<div>
				<Checkbox
					color='primary'
					label={t('ticket.filter.participating_label')}
					name='isParticipating'
					size='sm'
					checked={query.isParticipating || false}
					onChange={onCheckboxChange}
				/>
			</div>
			{error && <div className='tw-my-1.5 tw-text-base tw-text-danger-strong2'>{error}</div>}
		</>
	)
}

export default TicketSearch
