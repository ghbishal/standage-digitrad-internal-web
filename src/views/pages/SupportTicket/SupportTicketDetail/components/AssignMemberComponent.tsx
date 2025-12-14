import MemberListComponent from './MemberListComponent'
import Requester from './RequesterComponent'
import { EAssignRole } from '../../type'
import { useTranslation } from 'react-i18next'
import { TGetSupportTicketResponseContent } from '@/models'

interface AssignMemberProps {
	ticket?: TGetSupportTicketResponseContent
}

const AssignMemberComponent = (props: AssignMemberProps) => {
	const { t } = useTranslation()
	const { ticket } = props
	const requester = ticket?.ticketMembers?.requester
	const assignee = ticket?.ticketMembers?.assignee
	const otherMembers = ticket?.ticketMembers?.otherMembers || []

	const requesterAndAssigneeMembers = [...(requester ? [requester] : []), ...(assignee?.uuid ? [assignee] : [])]

	return (
		<div className='tw-flex tw-flex-col tw-gap-4'>
			<Requester requester={ticket?.ticketMembers?.requester} />
			<MemberListComponent
				title={t('ticket.ticket_detail.tab_left.assign_member.assignee')}
				ticket={ticket}
				members={
					requesterAndAssigneeMembers && requesterAndAssigneeMembers.length > 0 ? requesterAndAssigneeMembers : []
				}
				assignRole={EAssignRole.Assignee}
			/>
			<MemberListComponent
				title={t('ticket.ticket_detail.tab_left.assign_member.otherMembers')}
				ticket={ticket}
				members={otherMembers}
				assignRole={EAssignRole.OtherMember}
				allowMultiple={true}
			/>
		</div>
	)
}

export default AssignMemberComponent
