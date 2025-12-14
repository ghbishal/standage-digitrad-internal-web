import { FC, useRef, useState } from 'react'
import UserAvatar from '@standage-jp/digitrad-ui/Molecules/UserAvatar'
import { useHover, useOnClickOutside } from '@/utilities'
import { useTranslation } from 'react-i18next'
import { ChevronRight, ChevronDown } from 'react-feather'
import { useQueryClient } from '@tanstack/react-query'
import { DynamicActionDropdown } from './DynamicActionDropdown'
import SubMemberList from './SubMemberList'
import { useTicketStore } from '@/views/pages/SupportTicket/store/ticketStore'
import AssigningMember from './AssigningMember'
import RemoveMemberModal from './RemoveMemberComponent'
import { EAssignRole, EAssignMode, TAssignMode, TAssignRole, Status } from '@/views/pages/SupportTicket/type'
import { useUpdateTicketMembers } from '@/api/tickets'
import { checkGroupPermission } from '@/acl/usePermission'
import { useCurrentUser } from '@/api'
import { TSupportTicketAssignee, TGetSupportTicketResponseContent, TUpdateTicketMembersRequestContent } from '@/models'
import Tooltip from '@standage-jp/digitrad-ui/Atoms/Tooltip'
import dayjs from 'dayjs'

interface MemberListComponentProps {
	ticket?: TGetSupportTicketResponseContent
	title: string
	members: TSupportTicketAssignee[]
	assignRole: TAssignRole
	allowMultiple?: boolean
}

const MemberListComponent: FC<MemberListComponentProps> = ({
	ticket,
	title,
	members,
	assignRole,
	allowMultiple = false
}) => {
	const { t } = useTranslation()
	const ref = useRef<HTMLDivElement | null>(null)
	const dropdownRef = useRef<HTMLDivElement | null>(null)
	const [isMoreVisible, setIsMoreVisible] = useState(false)
	const [isShowSubList, setIsShowSubList] = useState(false)
	const [isOpenAssignMemberModal, setIsOpenAssignMemberModal] = useState<boolean>(false)
	const [assignedMembers, setAssignedMembers] = useState<MemberListComponentProps['members']>(members ?? [])
	const [assignMode, setAssignMode] = useState<TAssignMode>(EAssignMode.Add)
	const { data: currentUser } = useCurrentUser()

	const queryClient = useQueryClient()

	const { mutate: updateTicketMembers } = useUpdateTicketMembers()

	useOnClickOutside(dropdownRef, () => setIsMoreVisible(false))

	const isHover = useHover(ref)

	let assigneeMembers = members
	if (assignRole === EAssignRole.Assignee) {
		assigneeMembers = assigneeMembers.filter(member => member.type === 'assignee')
	}

	const requesterMember = members.find(member => member.type === 'requester')
	const assigneeMember = members.find(member => member.type === 'assignee')
	const mainMember =
		assignRole === EAssignRole.Assignee
			? assigneeMembers && assigneeMembers.length > 0
				? assigneeMembers[0]
				: null
			: members && members.length > 0
				? members[0]
				: null
	const remainingMembers =
		assignRole === EAssignRole.Assignee
			? assigneeMembers && assigneeMembers.length > 1
				? assigneeMembers.slice(1)
				: []
			: members && members.length > 1
				? members.slice(1)
				: []
	let isAssignedToCurrentUser =
		!ticket?.ticketMembers?.assignee || ticket?.ticketMembers?.assignee?.uuid === currentUser?.uuid

	if (ticket?.ticketMembers?.requester?.uuid === currentUser?.uuid) {
		isAssignedToCurrentUser = true
	}

	const {
		setSelectedMemberUuid,
		openRemoveMemberModal,
		isOpenRemoveMemberModal,
		closeRemoveMemberModal,
		setSelectedRole,
		selectedRole
	} = useTicketStore()

	const handleMoreClick = () => {
		setIsMoreVisible(!isMoreVisible)
	}

	const handleAddMoreMembers = () => {
		setAssignMode(EAssignMode.Add)
		setIsOpenAssignMemberModal(true)

		setAssignedMembers(assignRole === EAssignRole.Assignee ? assigneeMembers : members)
	}
	const handleUpdateMainMember = () => {
		setAssignMode(EAssignMode.Change)
		setIsOpenAssignMemberModal(true)
		setAssignedMembers(members)
	}

	const handleOpenRemoveMemberModal = (memberUuid?: string) => {
		setAssignMode(EAssignMode.Remove)

		if (memberUuid) {
			setSelectedMemberUuid(memberUuid)
			setSelectedRole(assignRole)
		}
		openRemoveMemberModal()
	}

	const onAssignMembers = (members: MemberListComponentProps['members']) => {
		const updateTicketMembers: TUpdateTicketMembersRequestContent = {}

		if (assignRole === EAssignRole.Assignee) {
			updateTicketMembers.assignee = { userUuid: members[0]?.uuid }
		} else if (assignRole === EAssignRole.OtherMember) {
			updateTicketMembers[assignRole] = members
				.map(member => ({ userUuid: member.uuid }))
				.filter(user => user.userUuid !== undefined)
		}

		if (Object.keys(updateTicketMembers).length) {
			handleSaveTicketMembers(updateTicketMembers)
		}
	}

	const onAssignToSelf = () => {
		if (!currentUser || !ticket) return

		const updateTicketMembers: TUpdateTicketMembersRequestContent = {
			assignee: { userUuid: currentUser.uuid }
		}

		handleSaveTicketMembers(updateTicketMembers)
	}

	const onRemoveMember = (status: boolean) => {
		if (status) {
			resetChatHocQueries()
		}
	}

	const resetChatHocQueries = () => {
		queryClient.resetQueries({ queryKey: ['searchParticipants'] })
		queryClient.resetQueries({ queryKey: ['getRules'] })
	}

	const handleSaveTicketMembers = async (updatedTicket: TUpdateTicketMembersRequestContent) => {
		if (!ticket) return

		await updateTicketMembers(
			{ req: updatedTicket, encodedTicketId: ticket.encodedTicketId },
			{
				onSuccess: () => {
					resetChatHocQueries()
				},
				onError: () => {}
			}
		)
	}

	return (
		<div>
			<div ref={ref} className='tw-group tw-flex tw-items-center tw-justify-start tw-space-x-4'>
				{allowMultiple && remainingMembers.length > 0 ? (
					<button onClick={() => setIsShowSubList(!isShowSubList)}>
						{isShowSubList ? <ChevronDown size={20} opacity={0.3} /> : <ChevronRight size={20} opacity={0.3} />}
					</button>
				) : (
					<div className='tw-h-4 tw-w-4' />
				)}
				<p className='tw-text-md tw-w-20 tw-text-end tw-text-[13px]'>{title}</p>
				<div className='tw-flex tw-grow tw-items-center tw-space-x-1.5 tw-text-sm tw-text-positive-strong'>
					{mainMember ? (
						<Tooltip
							disabled={!mainMember.followUpDate}
							content={`${t('ticket.common.follow_up')}: ${dayjs(mainMember.followUpDate).format('YYYY-MM-DD HH:mm')}`}
						>
							<div>
								<UserAvatar
									avatarSize={28}
									avatar={mainMember.photo ?? ''}
									firstName={mainMember.firstName}
									lastName={mainMember.lastName}
									showCompany
									companyName={mainMember.company?.companyName || 'Unknown Company'}
								/>
							</div>
						</Tooltip>
					) : (
						<>
							<UserAvatar avatarSize={28} />
							<p className='tw-text-[13px]'>{t('ticket.ticket_detail.tab_left.assign_member.unassigned')}</p>
						</>
					)}
				</div>
				{(isHover || isMoreVisible) &&
					checkGroupPermission('ticket', 'edit') &&
					(assignRole === EAssignRole.Assignee || (assignRole === EAssignRole.OtherMember && mainMember)) && (
						<DynamicActionDropdown
							ref={dropdownRef}
							isMoreVisible={isMoreVisible}
							role={assignRole}
							memberCount={
								assignRole === EAssignRole.Assignee ? (assigneeMember ? 1 : 0) : members ? members.length : 0
							}
							onClick={handleMoreClick}
							onAssignNew={handleAddMoreMembers}
							onUpdateMain={handleUpdateMainMember}
							onRemove={() => handleOpenRemoveMemberModal(mainMember?.uuid)}
							status={mainMember ? Status.EDIT : Status.ASSIGN}
							isSubList={false}
							isAssignedToCurrentUser={isAssignedToCurrentUser}
							onAssignToSelf={onAssignToSelf}
						/>
					)}
			</div>

			{allowMultiple && isShowSubList && remainingMembers.length > 0 && (
				<SubMemberList
					members={remainingMembers}
					assignRole={assignRole}
					onRemoveMember={handleOpenRemoveMemberModal}
				/>
			)}
			{isOpenRemoveMemberModal && (
				<RemoveMemberModal
					isOpen={isOpenRemoveMemberModal}
					toggle={closeRemoveMemberModal}
					ticket={ticket}
					assignRole={selectedRole}
					onRemoveMember={onRemoveMember}
				/>
			)}
			{isOpenAssignMemberModal && (
				<AssigningMember
					allowMultiple={[EAssignRole.OtherMember].includes(assignRole)}
					assignRole={assignRole}
					assignMode={assignMode}
					assignedMembers={
						assignRole === EAssignRole.Assignee
							? assignMode === EAssignMode.Change
								? assignedMembers
										.concat(requesterMember ? [requesterMember] : [])
										.concat(assigneeMember ? [assigneeMember] : [])
								: assignedMembers
										.concat(requesterMember ? [requesterMember] : [])
										.concat(assigneeMember ? [assigneeMember] : [])
							: assignedMembers
					}
					onClose={() => setIsOpenAssignMemberModal(false)}
					onAssignMembers={onAssignMembers}
				/>
			)}
		</div>
	)
}

export default MemberListComponent
