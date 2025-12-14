import Dialog from '@standage-jp/digitrad-ui/Atoms/Dialog'
import { Button } from '@standage-jp/digitrad-ui/Control/Buttons/Button'
import { FC, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useTicketStore } from '@/views/pages/SupportTicket/store/ticketStore'
import { EAssignRole } from '@/views/pages/SupportTicket/type'
import { useUpdateTicketMembers } from '@/api'
import { TGetSupportTicketResponseContent, TUpdateTicketMembersRequestContent } from '@/models'

interface RemoveMemberModalProps {
	ticket?: TGetSupportTicketResponseContent
	isOpen: boolean
	assignRole: EAssignRole
	toggle?: () => void
	onRemoveMember?: (status: boolean) => void
}

const RemoveMemberModal: FC<RemoveMemberModalProps> = ({ ticket, isOpen, toggle, assignRole, onRemoveMember }) => {
	const { t } = useTranslation()
	const { selectedMemberUuid, setSelectedUser, closeRemoveMemberModal } = useTicketStore()

	const [isLoading, setIsLoading] = useState(false)

	const { mutate: updateTicketMembers } = useUpdateTicketMembers()

	const buildUpdatedTicket = () => {
		if (!ticket) return null

		const updatedTicketMembers: TUpdateTicketMembersRequestContent = {
			assignee: ticket?.ticketMembers?.assignee?.uuid ? { userUuid: ticket.ticketMembers.assignee.uuid } : undefined,
			otherMembers: ticket?.ticketMembers?.otherMembers
				? ticket.ticketMembers.otherMembers.map(member => ({ userUuid: member.uuid }))
				: undefined
		}

		switch (assignRole) {
			case EAssignRole.Assignee:
				setSelectedUser(null)
				updatedTicketMembers.assignee = undefined
				break

			case EAssignRole.OtherMember:
				updatedTicketMembers.otherMembers =
					updatedTicketMembers.otherMembers?.filter(user => user.userUuid !== selectedMemberUuid) || undefined
				break

			default:
				console.warn('Unsupported role for removal:', assignRole)
				return null
		}

		return updatedTicketMembers
	}

	const handleRemoveUser = async () => {
		if (!ticket) {
			console.warn('Ticket is not available for update.')
			return
		}

		const updatedTicket = buildUpdatedTicket()

		if (!updatedTicket) return

		setIsLoading(true)

		await updateTicketMembers(
			{ req: updatedTicket, encodedTicketId: ticket.encodedTicketId },
			{
				onSuccess: () => {
					closeRemoveMemberModal()
					if (onRemoveMember) {
						onRemoveMember(true)
					}
				},
				onError: error => {
					console.error('Failed to update ticket:', error)
				},
				onSettled: () => {
					setIsLoading(false)
				}
			}
		)
	}

	return (
		<Dialog isOpen={isOpen} w={600} toggle={toggle}>
			<section className='tw-flex tw-flex-col tw-items-center tw-space-y-5 tw-px-[3.75rem] tw-py-10'>
				<p className='tw-text-h4 tw-font-bold tw-text-positive-strong'>
					{t('ticket.ticket_detail.tab_left.assign_member.confirm')}
				</p>
				<p className='tw-w-full tw-whitespace-pre tw-text-center tw-text-base tw-text-positive-normal'>
					{t('ticket.ticket_detail.tab_left.assign_member.do_you_want_to_remove_member')}
				</p>
				<div className='tw-flex tw-gap-2'>
					<Button onClick={handleRemoveUser} isLoading={isLoading} disabled={isLoading}>
						{t('ticket.ticket_detail.tab_left.assign_member.btn_remove_member')}
					</Button>
					<Button
						color='secondary'
						className='!tw-bg-secondary-base'
						onClick={closeRemoveMemberModal}
						disabled={isLoading}
					>
						{t('ticket.ticket_detail.tab_left.assign_member.btn_cancel')}
					</Button>
				</div>
			</section>
		</Dialog>
	)
}

export default RemoveMemberModal
