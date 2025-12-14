import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Check, HelpCircle } from 'react-feather'
import classNames from 'classnames'
import { ScrollArea, ScrollBar } from '@standage-jp/digitrad-ui/shadcnUI/scroll-area'
import { useTranslation } from 'react-i18next'
import UserAvatar from '@standage-jp/digitrad-ui/Molecules/UserAvatar'
import { InputSearch } from '@standage-jp/digitrad-ui/Form/Inputs/InputSearch'
import { useTicketTableStore } from '../store/state'
import { Checkbox } from '@standage-jp/digitrad-ui/Control/Checkbox'
import { STATUS_TYPE_ENUM } from '@standage-jp/digitrad-ui/Atoms/StatusTransition/constants'
import { FilterMenuDisplayRenderer } from '@standage-jp/digitrad-ui/Control/FilterMenu'
import { TicketFilterMenu } from './TicketSearch'
import { useTicketDefinitions } from '../hooks/useTicketDefinitions'
import { getLangId, useSearch } from '@/utilities'
import { listToHashMap } from '@standage-jp/digitrad-ui/utils'
import { useGetUsers } from '@/api/users'

import { TUserList } from '@/models'
import { TGetProjectsResponseContent } from '@/models/support'
import { getTicketTypesByTypePermission } from '@/acl/usePermission'

export interface FilterItem {
	id: string
	label: string
	isActive: boolean
}

export interface FilterProps {
	data: FilterItem[]
	selectedValues: string[]
	onValueChange: (ids: string[]) => void
	name: string
}

export const ItemsFilter: React.FC<FilterProps> = ({ data, selectedValues, onValueChange, name }: FilterProps) => {
	const type = data?.[0]?.label
	const { t, i18n } = useTranslation()
	const langId = getLangId(i18n.language)
	const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set(selectedValues))
	const { statuses, projects, priorities, ticketTypes } = useTicketDefinitions(langId)
	const transformDefinitionData = (data: TGetProjectsResponseContent) =>
		data.map(({ id, content }) => ({ id: String(id), content: content }))

	const statusData = useMemo(() => transformDefinitionData(statuses), [statuses])
	const projectData = useMemo(() => transformDefinitionData(projects), [projects])
	const priorityData = useMemo(() => transformDefinitionData(priorities), [priorities])
	const ticketTypeData = useMemo(() => {
		const typesLimit = getTicketTypesByTypePermission('fe_tech_support')
		if (Array.isArray(typesLimit)) {
			const newTicketTypes = ticketTypes.filter(item => typesLimit.includes(item.id))
			return transformDefinitionData(newTicketTypes)
		}
		return transformDefinitionData(ticketTypes)
	}, [ticketTypes])

	const dataFilter =
		type === 'statusIds'
			? statusData
			: type === 'projectIds'
				? projectData
				: type === 'priorityIds'
					? priorityData
					: ticketTypeData

	const allChecked = selectedIds.size === dataFilter.length && dataFilter.length > 0
	const isIndeterminate = selectedIds.size > 0 && selectedIds.size < dataFilter.length
	const selectedItemList = useMemo(() => {
		const convertSetString = new Set([...selectedIds].map(String))
		return dataFilter.map(item => ({
			id: item.id,
			label: item.content, // Use content as label
			isActive: convertSetString.has(item.id)
		}))
	}, [dataFilter, selectedIds])

	const handleChangeEstimate = (item: FilterItem) => {
		setSelectedIds(prevSet => {
			const convertSetString = new Set([...prevSet].map(String))
			const newSet = new Set(convertSetString)
			if (newSet.has(item.id)) {
				newSet.delete(item.id)
			} else {
				newSet.add(item.id)
			}
			onValueChange([...newSet])
			return newSet
		})
	}

	const handleSelectAll = (isChecked: boolean) => {
		if (isChecked) {
			const allIds = dataFilter.map(item => item.id)
			const newSet = new Set(allIds)

			setSelectedIds(newSet)
			onValueChange([...newSet])
		} else {
			onValueChange([])
			setSelectedIds(new Set())
		}
	}

	return (
		<div className='tw-mt-3 tw-border-b tw-border-t tw-border-trans-muted'>
			<ScrollArea className='tw-px-6 tw-py-4'>
				<div className='tw-flex tw-flex-col tw-gap-2'>
					<div className='tw-flex tw-gap-2 tw-text-[#646b7f]'>
						<Checkbox
							id={`checkbox-${name}`}
							name={name}
							checked={allChecked}
							indeterminate={isIndeterminate}
							onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleSelectAll(e.target.checked)}
							color='primary'
							size='md'
						/>
						<label htmlFor={`checkbox-${name}`}>{t('ticket.filter.all')}</label>
					</div>

					<div className='tw-flex tw-flex-col tw-gap-1'>
						{!!selectedItemList &&
							selectedItemList.map(item => (
								<div
									onClick={() => handleChangeEstimate(item)}
									key={item.id}
									className={classNames(
										'tw-flex tw-items-center tw-justify-between tw-rounded tw-py-2 tw-pl-3 tw-pr-2',
										{
											'hover:tw-bg-option-hover2': !item?.isActive,
											'tw-bg-option-selected': item?.isActive,
											'tw-bg-option-hover': !item?.isActive
										}
									)}
								>
									{t(item?.label)}
									{item?.isActive && <Check size={16} color={'rgba(185, 91, 0, 1)'} />}
								</div>
							))}
					</div>
				</div>
				<ScrollBar orientation='vertical' />
			</ScrollArea>
		</div>
	)
}

ItemsFilter.displayName = 'ItemsFilter'

export interface UserFilterItem {
	id: string
	photo: string
	firstName: string
	lastName: string
}

export interface UserFilterProps {
	data: { label: string; value: string }[]
	selectedValues: string[]
	onValueChange: (ids: string[]) => void
}

export const dataTransform = (
	data: { id: string; label: string }[] | UserFilterItem[],
	selectedIdsSet: Set<string>
) => {
	return data.filter(item => selectedIdsSet.has(item.id))
}

export const UserFilter: React.FC<UserFilterProps> = ({
	selectedValues = [],
	onValueChange,
	data
}: UserFilterProps) => {
	const type = data?.[0]?.label
	const { t } = useTranslation()
	const selectedIdHashMap = useMemo(() => new Set(selectedValues), [selectedValues])
	const {
		assigneeSearch,
		requesterSearch,
		otherMembersSearch,
		setAssigneeSearch,
		setRequesterSearch,
		setOtherMembersSearch,
		selectedAssignees,
		selectedRequesters,
		selectedOtherMembers,
		defaultTableQuery
	} = useTicketTableStore()

	const { query } = useSearch({
		defaultValues: defaultTableQuery
	})
	const requesterIdsFromUrl = query.requesters || []
	const assigneeIdsFromUrl = query.assignees || []
	const otherMemberIdsFromUrl = query.otherMembers || []

	const memberIdsFromUrl =
		type === 'assignee' ? assigneeIdsFromUrl : type === 'requester' ? requesterIdsFromUrl : otherMemberIdsFromUrl
	const memberSearch =
		type === 'assignee' ? assigneeSearch : type === 'requester' ? requesterSearch : otherMembersSearch
	const queryMember =
		type === 'assignee' ? query.assignees : type === 'requester' ? query.requesters : query.otherMembers

	const { data: searchMembers } = useGetUsers(
		{
			limit: 10,
			nameOrEmailPartial: memberSearch,
			uuid: queryMember || []
		},
		{ enabled: (queryMember || []).length > 0 || !!memberSearch }
	)

	const queryAssignee: { orgUnitSid?: string } = {}
	if (type === 'assignee') {
		queryAssignee.orgUnitSid = REACT_APP_STANDAGE_COMPANY_SID
	}

	const { data: selectedMembersNew, refetch } = useGetUsers(
		{ uuid: memberIdsFromUrl, limit: 25, ...queryAssignee },
		{ enabled: memberIdsFromUrl.length > 0 }
	)

	useEffect(() => {
		const fetchData = async () => {
			await refetch()
		}
		fetchData()
	}, [])

	const transformUserData = (users: TUserList) => {
		const uuids = new Set<string>()
		const transformedUsers = []

		for (const { uuid: id, firstName, lastName, photo } of users) {
			if (!uuids.has(id)) {
				uuids.add(id)
				transformedUsers.push({ id, firstName, lastName, photo })
			}
		}

		return transformedUsers
	}

	const members = useMemo(() => searchMembers?.pages.flatMap(page => page.rows) ?? [], [searchMembers])

	const membersData = useMemo(() => {
		const allMembers = [...members, ...(selectedMembersNew?.pages.flatMap(page => page.rows) ?? [])]
		return transformUserData(allMembers)
	}, [members, selectedMembersNew])

	const currentSearch =
		type === 'assignee' ? assigneeSearch : type === 'requester' ? requesterSearch : otherMembersSearch
	const setCurrentSearch =
		type === 'assignee' ? setAssigneeSearch : type === 'requester' ? setRequesterSearch : setOtherMembersSearch
	const updateSelectedUsers = useCallback(
		(userData: UserFilterItem[], matchedUsers: UserFilterItem[]) => {
			const selectedUser =
				type === 'assignee' ? selectedAssignees : type === 'requester' ? selectedRequesters : selectedOtherMembers
			const updatedSelectedUsers = [
				...selectedUser.filter(
					selectedUser =>
						selectedIdHashMap.has(selectedUser.id) ||
						// Keep users that were previously selected but not in the current search user list
						!userData.some(user => user.id === selectedUser.id)
				),
				...matchedUsers.filter(user => !selectedUser.some(selectedUser => selectedUser.id === user.id))
			]

			return updatedSelectedUsers
		},
		[selectedAssignees, selectedIdHashMap, selectedRequesters, type, selectedOtherMembers]
	)

	// Combine users with selected users & search users
	const combinedUsers = useMemo(() => {
		const uniqueUsers = [...membersData]
		selectedValues.forEach(selectedId => {
			if (!uniqueUsers.some(user => user.id.toString() === selectedId)) {
				const selectedUser =
					selectedAssignees.find(user => user.id.toString() === selectedId) ||
					selectedRequesters.find(user => user.id.toString() === selectedId) ||
					selectedOtherMembers.find(user => user.id.toString() === selectedId)
				if (selectedUser) uniqueUsers.push(selectedUser)
			}
		})
		return uniqueUsers
	}, [membersData, selectedValues, selectedAssignees, selectedRequesters, selectedOtherMembers])

	const selectedUsers: UserFilterItem[] = useMemo(() => {
		// First, filter users that match the selectedIdHashMap
		const matchedUsers = membersData.filter(user => selectedIdHashMap.has(user.id))

		return updateSelectedUsers(membersData as UserFilterItem[], matchedUsers as UserFilterItem[])
	}, [membersData, selectedIdHashMap, updateSelectedUsers])

	const onChange = React.useCallback(
		(value: string) => {
			const currentValueSet = new Set(selectedValues)
			if (currentValueSet.has(value)) {
				currentValueSet.delete(value)
			} else {
				currentValueSet.add(value)
			}
			onValueChange([...currentValueSet])
		},
		[onValueChange, selectedValues]
	)

	const renderSelectedUsers = useMemo(() => {
		if (!selectedUsers.length) {
			return (
				<span className='tw-select-none tw-rounded-[100px] tw-border tw-border-dashed tw-border-trans-weak tw-px-3 tw-py-1.5 tw-text-xs tw-text-[#0D172680]'>
					{t('ticket.filter.none')}
				</span>
			)
		}

		return (
			<div className='tw-flex'>
				{selectedUsers.slice(0, 3).map((selectedUser, index) => (
					<UserAvatar
						className={classNames(
							'tw-flex tw-items-center tw-rounded-full tw-border-[1.5px] tw-border-negative-strong',
							{ '-tw-ml-2.5': index }
						)}
						key={selectedUser.id}
						avatar={selectedUser.photo}
						showName={false}
						firstName={selectedUser.firstName}
						lastName={selectedUser.lastName}
						avatarSize={24}
					/>
				))}
			</div>
		)
	}, [selectedUsers, t])

	return (
		<div className='tw-mt-3 tw-border-b tw-border-t tw-border-trans-muted'>
			<div className='tw-flex tw-min-h-[48px] tw-items-center tw-justify-center tw-gap-2 tw-p-3 tw-text-sm tw-text-positive-normal'>
				<span>{t('common.search.selected')} </span>
				{renderSelectedUsers}
			</div>
			<div className='tw-px-6 tw-pb-4'>
				<InputSearch
					value={currentSearch}
					onEmitSearch={({ search }) => setCurrentSearch(search)}
					debounce={700}
					placeholder={t('ticket.filter.filter_placeholder')}
				/>
			</div>
			<ScrollArea className='tw-px-6'>
				<div className='tw-flex tw-h-[208px] tw-flex-col tw-gap-1'>
					{!!combinedUsers &&
						combinedUsers.map(user => (
							<div
								onClick={() => onChange(user.id)}
								key={user.id}
								className={classNames(
									'tw-flex tw-cursor-pointer tw-items-center tw-justify-between tw-rounded-[3px] tw-px-2.5 tw-py-1.5 tw-text-positive-normal',
									{
										'tw-bg-option-active tw-text-positive-strong': selectedIdHashMap.has(user.id),
										'tw-bg-option-hover hover:tw-bg-option-hover2 hover:tw-text-positive-strong':
											!selectedIdHashMap.has(user.id)
									}
								)}
							>
								<UserAvatar
									className='tw-flex tw-items-center tw-gap-2 [&_.companyName]:tw-text-sm'
									avatar={user.photo as string}
									showCompany
									firstName={user.firstName}
									lastName={user.lastName}
									avatarSize={24}
								/>
								{selectedIdHashMap.has(user.id) && <Check size={14} className='tw-text-primary-strong2' />}
							</div>
						))}
					{!!currentSearch && !membersData.length && (
						<div className='tw-m-auto tw-flex tw-flex-col tw-items-center tw-justify-center tw-gap-2'>
							<HelpCircle size={48} color={'#0d17264d'} />
							<h5>{t('ticket.filter.no_result')}</h5>
							<small>{t('ticket.filter.no_result_message')}</small>
						</div>
					)}
				</div>
				<ScrollBar orientation='vertical' />
			</ScrollArea>
		</div>
	)
}

UserFilter.displayName = 'UserFilter'

export const DisplayData = React.memo(({ displayData = [] }: { displayData: { value: string; label: string }[] }) => {
	return (
		<span className='tw-line-clamp-1 tw-flex tw-items-center tw-text-base'>
			{displayData.length > 0 &&
				displayData.slice(0, 2).map(({ value, label }, index, arr) => (
					<span key={value} className='tw-mr-2 tw-text-primary-strong1'>
						{label}
						{index < arr.length - 1 && ', '}
					</span>
				))}
		</span>
	)
})

export const FilterDisplayProjectRenderer: FilterMenuDisplayRenderer<TicketFilterMenu> = ({ selectedValues }) => {
	const { i18n } = useTranslation()
	const langId = getLangId(i18n.language)
	const { projects } = useTicketDefinitions(langId)
	const projectsHashMap = listToHashMap(projects, 'id')

	if (!selectedValues.length) return null

	return (
		<DisplayData
			displayData={selectedValues.map(value => ({ value: value, label: projectsHashMap?.[+value]?.content }))}
		/>
	)
}

export const FilterDisplayTicketTypeRenderer: FilterMenuDisplayRenderer<TicketFilterMenu> = ({ selectedValues }) => {
	const { i18n } = useTranslation()
	const langId = getLangId(i18n.language)
	const { ticketTypes } = useTicketDefinitions(langId)
	const ticketTypesHashMap = listToHashMap(ticketTypes, 'id')

	if (!selectedValues.length) return null

	return (
		<DisplayData
			displayData={selectedValues.map(value => ({ value: value, label: ticketTypesHashMap?.[+value]?.content }))}
		/>
	)
}

export const FilterDisplayPriorityRenderer: FilterMenuDisplayRenderer<TicketFilterMenu> = ({ selectedValues }) => {
	const { i18n } = useTranslation()
	const langId = getLangId(i18n.language)
	const { priorities } = useTicketDefinitions(langId)
	const prioritiesHashMap = listToHashMap(priorities, 'id')

	if (!selectedValues.length) return null

	return (
		<DisplayData
			displayData={selectedValues.map(value => ({ value: value, label: prioritiesHashMap?.[+value]?.content }))}
		/>
	)
}
export const StatusDisplayData = React.memo(
	({ displayData = [] }: { displayData: { value: string; label: string }[] }) => {
		const { t } = useTranslation()
		const targetIds = [STATUS_TYPE_ENUM.IN_PROGRESS, STATUS_TYPE_ENUM.FINAL_CONFIRMATION, STATUS_TYPE_ENUM.NEW]

		const isNotClosed =
			displayData.length === targetIds.length &&
			targetIds.every(targetId => displayData.some(item => item.value.toString() === String(targetId)))

		return (
			<span className=' tw-flex tw-text-base'>
				{isNotClosed ? (
					<span className='tw-text-primary-strong2'>{t('ticket.filter.status_not_closed')}</span>
				) : (
					<>
						{displayData.length > 0 &&
							displayData.slice(0, 2).map(({ value, label }, index, arr) => (
								<span key={value} className=' tw-mr-2 tw-line-clamp-1 tw-text-primary-strong1'>
									{label}
									{index < arr.length - 1 && ', '}
								</span>
							))}
					</>
				)}
			</span>
		)
	}
)

export const FilterDisplayStatusRenderer: FilterMenuDisplayRenderer<TicketFilterMenu> = ({ selectedValues }) => {
	const { i18n } = useTranslation()
	const langId = getLangId(i18n.language)
	const { statuses } = useTicketDefinitions(langId)

	const statusesHashMap = listToHashMap(statuses, 'id')
	if (!selectedValues.length) return null

	return (
		<StatusDisplayData
			displayData={selectedValues.map(value => ({ value: value, label: statusesHashMap?.[+value]?.content }))}
		/>
	)
}

export const UserDisplayData = ({ displayData = [] }: { displayData: UserFilterItem[] }) => {
	return (
		<span className='tw-flex tw-items-center'>
			{displayData.length > 0 &&
				displayData.slice(0, 2).map(({ id, photo, firstName, lastName }, index) => (
					<UserAvatar
						className={classNames(
							'tw-flex tw-items-center tw-rounded-full tw-border-[1.5px] tw-border-negative-strong',
							{
								'-tw-ml-2.5': index
							}
						)}
						key={id}
						avatar={photo}
						showName={false}
						firstName={firstName}
						lastName={lastName}
						avatarSize={24}
					/>
				))}
		</span>
	)
}

const { REACT_APP_STANDAGE_COMPANY_SID } = import.meta.env

export const FilterDisplayRequesterRenderer: FilterMenuDisplayRenderer<TicketFilterMenu> = ({ selectedValues }) => {
	const { requesterSearch } = useTicketTableStore()
	const { data: searchRequesters } = useGetUsers(
		{ uuid: selectedValues, limit: 25 },
		{ enabled: selectedValues.length > 0 || !!requesterSearch }
	)

	const requesters = useMemo(() => searchRequesters?.pages.flatMap(page => page.rows) ?? [], [searchRequesters])

	const displayData = useMemo(() => {
		const usersHashMap = listToHashMap(requesters, 'uuid')
		return selectedValues.map(value => usersHashMap[value])
	}, [selectedValues, requesters]) as unknown as UserFilterItem[]

	return requesters.length > 0 && <UserDisplayData displayData={displayData} />
}
export const FilterDisplayAssigneeRenderer: FilterMenuDisplayRenderer<TicketFilterMenu> = ({ selectedValues }) => {
	const { assigneeSearch } = useTicketTableStore()
	const { data: searchAssignees } = useGetUsers(
		{
			uuid: selectedValues,
			limit: 25,
			orgUnitSid: REACT_APP_STANDAGE_COMPANY_SID
		},
		{ enabled: selectedValues.length > 0 || !!assigneeSearch }
	)

	const assignees = useMemo(() => searchAssignees?.pages.flatMap(page => page.rows) ?? [], [searchAssignees])

	const displayData = useMemo(() => {
		const usersHashMap = listToHashMap(assignees, 'uuid')
		return selectedValues.map(value => usersHashMap[value])
	}, [selectedValues, assignees]) as unknown as UserFilterItem[]

	return assignees?.length > 0 && <UserDisplayData displayData={displayData} />
}

export const FilterDisplayOtherMemberRenderer: FilterMenuDisplayRenderer<TicketFilterMenu> = ({ selectedValues }) => {
	const { otherMembersSearch } = useTicketTableStore()

	const { data: selectedOtherMembers } = useGetUsers(
		{ uuid: selectedValues, limit: 25 },
		{ enabled: selectedValues.length > 0 || !!otherMembersSearch }
	)

	const otherMembers = useMemo(
		() => selectedOtherMembers?.pages.flatMap(page => page.rows) ?? [],
		[selectedOtherMembers]
	)

	const displayData = useMemo(() => {
		const usersHashMap = listToHashMap(otherMembers, 'uuid')
		return selectedValues.map((value: string) => usersHashMap[value])
	}, [selectedValues, otherMembers]) as unknown as UserFilterItem[]

	return otherMembers?.length > 0 && <UserDisplayData displayData={displayData} />
}
