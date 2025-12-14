import { FC } from 'react'
import ItemSubComponent from './ItemSubComponent'
import { EAssignRole, Status } from '@/views/pages/SupportTicket/type'
import { TSupportTicketAssignee } from '@/models'

interface SubMemberListProps {
	members: TSupportTicketAssignee[]
	assignRole: EAssignRole
	onRemoveMember: (memberUuid: string) => void
}

const SubMemberList: FC<SubMemberListProps> = ({ members, assignRole, onRemoveMember }) => {
	return (
		<div className='tw-flex tw-flex-col tw-pl-4'>
			{members.map(member => (
				<ItemSubComponent
					key={member.uuid}
					memberUuid={member.uuid}
					firstName={member.firstName}
					lastName={member.lastName}
					companyName={member.company?.companyName ?? ''}
					status={Status.REMOVE}
					role={assignRole}
					memberAccount={members.length}
					onRemove={() => onRemoveMember(member.uuid)}
				/>
			))}
		</div>
	)
}

export default SubMemberList
