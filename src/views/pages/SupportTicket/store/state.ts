import { create } from 'zustand'
import { STATUS_TYPE_ENUM } from '@standage-jp/digitrad-ui/Atoms/StatusTransition/constants'
import { UserFilterItem } from '../components/TIcketTableFilterItems'
import { TGetTicketsTableQuery } from '@/models'

interface TicketTableState {
	defaultTableQuery: TGetTicketsTableQuery
	setDefaultTableQuery: (state: TGetTicketsTableQuery) => void
	assigneeSearch: string
	requesterSearch: string
	otherMembersSearch: string
	setAssigneeSearch: (search: string) => void
	setRequesterSearch: (search: string) => void
	setOtherMembersSearch: (search: string) => void
	selectedRequesters: UserFilterItem[]
	selectedAssignees: UserFilterItem[]
	selectedOtherMembers: UserFilterItem[]
	setSelectedRequesters: (requesters: UserFilterItem[]) => void
	setSelectedAssignees: (assignees: UserFilterItem[]) => void
	setSelectedOtherMembers: (otherMembers: UserFilterItem[]) => void
}

export const useTicketTableStore = create<TicketTableState>(set => ({
	defaultTableQuery: {
		searchText: '',
		searchType: 'title',
		projectIds: [],
		ticketTypeIds: [],
		statusIds: [STATUS_TYPE_ENUM.IN_PROGRESS, STATUS_TYPE_ENUM.FINAL_CONFIRMATION, STATUS_TYPE_ENUM.NEW],
		priorityIds: [],
		requesters: [],
		assignees: [],
		otherMembers: [],
		isParticipating: false,
		sortBy: 'ticketId',
		sortOrder: 'desc'
	},
	setDefaultTableQuery: payload => set({ defaultTableQuery: payload }),
	assigneeSearch: '',
	requesterSearch: '',
	otherMembersSearch: '',
	setAssigneeSearch: search => set({ assigneeSearch: search }),
	setRequesterSearch: search => set({ requesterSearch: search }),
	setOtherMembersSearch: search => set({ otherMembersSearch: search }),
	selectedRequesters: [],
	selectedAssignees: [],
	selectedOtherMembers: [],
	setSelectedRequesters: requesters => set({ selectedRequesters: requesters }),
	setSelectedAssignees: assignees => set({ selectedAssignees: assignees }),
	setSelectedOtherMembers: otherMembers => set({ selectedOtherMembers: otherMembers })
}))
