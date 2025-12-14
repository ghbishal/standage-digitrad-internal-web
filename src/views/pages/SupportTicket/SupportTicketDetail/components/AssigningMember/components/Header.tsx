import { FC } from 'react'
import { X, ArrowRight } from 'react-feather'
import { useTranslation } from 'react-i18next'
import UserAvatar from '@standage-jp/digitrad-ui/Molecules/UserAvatar'
import { EAssignMode, EAssignRole, TAssignMode, TAssignRole } from '@/views/pages/SupportTicket/type'
import { TSupportTicketAssignee } from '@/models'

interface HeaderAssignModalProps {
	assignMode: TAssignMode
	assignRole: TAssignRole
	olderAssignedMembers?: TSupportTicketAssignee[] | null
	assignedMembers?: TSupportTicketAssignee[] | null
	onClose: () => void
}

const HeaderAssignModal: FC<HeaderAssignModalProps> = ({
	assignMode,
	assignRole,
	olderAssignedMembers,
	assignedMembers,
	onClose
}) => {
	const { t } = useTranslation()

	const getTranslationKey = () => {
		if (assignMode === EAssignMode.Add && assignRole === EAssignRole.Requester) {
			return {
				title: 'ticket.ticket_detail.ticket_modal.assign_member.header.select_requester.title',
				description: 'ticket.ticket_detail.ticket_modal.assign_member.header.select_requester.description'
			}
		}

		const toJsonKey = (typeName: string) => typeName.charAt(0).toLowerCase() + typeName.slice(1)
		const baseKey = assignMode === EAssignMode.Add ? 'add_member' : toJsonKey(assignRole)

		return {
			title: `ticket.ticket_detail.ticket_modal.assign_member.header.${baseKey}.title`,
			description: `ticket.ticket_detail.ticket_modal.assign_member.header.${baseKey}.description`
		}
	}

	const { title, description } = getTranslationKey()

	const olderAssigneeMember =
		olderAssignedMembers && olderAssignedMembers.length > 0
			? olderAssignedMembers.filter(member => member.type === 'assignee')
			: null
	const newAssignedMember =
		assignedMembers && assignedMembers.length > 0 ? assignedMembers.filter(member => member.type === 'assignee') : null

	return (
		<div className='tw-flex tw-flex-col tw-gap-2 tw-border-b tw-border-trans-muted tw-p-4'>
			<div className='tw-relative'>
				<h3 className='tw-w-full tw-text-center tw-text-primary-strong2'>{t(title)}</h3>
				<button
					className='tw-absolute tw-right-0 tw-top-1/2 tw-flex tw-h-6 tw-w-6 tw-flex-shrink-0 -tw-translate-y-1/2 tw-items-center tw-justify-center'
					onClick={onClose}
				>
					<X size={24} color='#0D1726' opacity={0.5} />
				</button>
			</div>
			<div className='tw-text-center tw-text-base tw-leading-[145%] tw-text-positive-normal'>{t(description)}</div>
			{assignMode === EAssignMode.Change && !!olderAssigneeMember?.length && (
				<div className='tw-flex tw-items-center tw-justify-center tw-gap-1.5'>
					<div className='tw-flex tw-items-center'>
						<UserAvatar
							avatarSize={28}
							avatar={olderAssigneeMember[0].photo ?? ''}
							showCompany={true}
							showName={true}
							firstName={olderAssigneeMember[0].firstName}
							lastName={olderAssigneeMember[0].lastName}
							companyName={olderAssigneeMember[0].company?.companyName || 'Unknown Company'}
						/>
					</div>
					<ArrowRight size={18} color='#0D1726' opacity={0.5} />
					<div className='tw-flex tw-items-center'>
						{assignedMembers?.length && olderAssignedMembers != assignedMembers ? (
							<UserAvatar
								avatarSize={28}
								avatar={newAssignedMember?.[0]?.photo ?? ''}
								showCompany={true}
								showName={true}
								firstName={newAssignedMember?.[0]?.firstName}
								lastName={newAssignedMember?.[0]?.lastName}
								companyName={newAssignedMember?.[0]?.company?.companyName}
							/>
						) : (
							<>
								<UserAvatar avatarSize={28} showCompany={false} showName={false} />
								<div className='tw-ml-1.5 tw-text-sm tw-text-positive-placeholder'>
									{t('ticket.ticket_detail.ticket_modal.assign_member.header.assign_user')}
								</div>
							</>
						)}
					</div>
				</div>
			)}
		</div>
	)
}

export default HeaderAssignModal
