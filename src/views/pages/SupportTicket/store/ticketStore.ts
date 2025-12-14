import { create } from 'zustand'
import { EAssignMode, EAssignRole } from '../../SupportTicket/type'
import { TGetSupportTicketResponseContent, TUserDetail } from '@/models'

type TicketState = {
	ticket: TGetSupportTicketResponseContent | null
	ticketId: number | null
	isEditing: boolean
	isLoading: boolean
	openModalTicketDetail: boolean
	error: string | null
	setTicket: (ticket: TGetSupportTicketResponseContent) => void
	setTicketId: (ticketId: number | null) => void
	setEditing: (editing: boolean) => void
	setIsLoading: (loading: boolean) => void
	setTitle: (newTitle: string) => void
	setOpenModalTicketDetail: (isOpen: boolean) => void
	toggleEditing: () => void
}

type MemberAssignState = {
	isOpenAssignMemberModal: boolean
	isOpenRemoveMemberModal: boolean
	assignMode: EAssignMode
	assignRole: EAssignRole
	selectedRole: EAssignRole
	selectedUser: TUserDetail | null
	selectedRequester: TUserDetail | null
	listUserAssignRole: TUserDetail[]
	updateMain: boolean
	userSearchTerm: string
	assignHistory: string[]
	selectedMemberUuid: string
	openAssignMemberModal: () => void
	closeAssignMemberModal: () => void
	openRemoveMemberModal: () => void
	closeRemoveMemberModal: () => void
	setAssignMode: (mode: EAssignMode) => void
	setAssignRole: (role: EAssignRole) => void
	setSelectedRole: (role: EAssignRole) => void
	setSelectedUser: (user: TUserDetail | null) => void
	setSelectedRequester: (user: TUserDetail | null) => void
	setListUserAssignRole: (users: TUserDetail[]) => void
	setUserSearchTerm: (term: string) => void
	setSelectedMemberUuid: (uuid: string) => void
}

export const useTicketStore = create<TicketState & MemberAssignState>(set => ({
	ticket: null,
	ticketId: null,
	isEditing: false,
	isLoading: false,
	openModalTicketDetail: false,
	error: null,
	isOpenAssignMemberModal: false,
	isOpenRemoveMemberModal: false,
	assignMode: EAssignMode.Add,
	assignRole: EAssignRole.Assignee,
	selectedRole: EAssignRole.Assignee,
	selectedUser: null,
	selectedRequester: null,
	listUserAssignRole: [],
	updateMain: false,
	userSearchTerm: '',
	assignHistory: [],
	selectedMemberUuid: '',

	setTicket: (ticket: TGetSupportTicketResponseContent) => set({ ticket }),

	setTicketId: (ticketId: number | null) => set({ ticketId }),

	setEditing: (editing: boolean) => set({ isEditing: editing }),

	setIsLoading: (loading: boolean) => set({ isLoading: loading }),

	setTitle: (newTitle: string) =>
		set(state => ({
			ticket: state.ticket ? { ...state.ticket, title: newTitle } : null
		})),

	setOpenModalTicketDetail: (isOpen: boolean) => set({ openModalTicketDetail: isOpen }),

	toggleEditing: () => set(state => ({ isEditing: !state.isEditing })),

	openAssignMemberModal: () => set({ isOpenAssignMemberModal: true }),

	closeAssignMemberModal: () => set({ isOpenAssignMemberModal: false }),

	openRemoveMemberModal: () => set({ isOpenRemoveMemberModal: true }),

	closeRemoveMemberModal: () => set({ isOpenRemoveMemberModal: false }),

	setAssignMode: (mode: EAssignMode) => set({ assignMode: mode }),

	setAssignRole: (role: EAssignRole) => set({ assignRole: role }),

	setSelectedRole: (role: EAssignRole) => set({ selectedRole: role }),

	setSelectedUser: (user: TUserDetail | null) => set({ selectedUser: user }),

	setSelectedRequester: (requester: TUserDetail | null) => set({ selectedRequester: requester }),

	setListUserAssignRole: (users: TUserDetail[]) => set({ listUserAssignRole: users }),

	setUserSearchTerm: (term: string) => set({ userSearchTerm: term }),

	setSelectedMemberUuid: (uuid: string) => set({ selectedMemberUuid: uuid })
}))
