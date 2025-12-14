import { useState } from 'react'
import Dialog from '@standage-jp/digitrad-ui/Atoms/Dialog'
import HeaderAssignModal from './components/Header'
import BodyAssignModal from './components/Body'
import FooterAssignModal from './components/Footer'
import { TAssignMode, TAssignRole, EAssignMode } from '@/views/pages/SupportTicket/type'
import { TSupportTicketAssignee } from '@/models'

interface Props {
	assignMode: TAssignMode
	assignRole: TAssignRole
	allowMultiple?: boolean
	assignedMembers?: TSupportTicketAssignee[] | null
	onAssignMembers?: (members: TSupportTicketAssignee[]) => void
	onClose: () => void
}

const AssigningMember = (props: Props) => {
	const { assignMode, assignRole, allowMultiple, assignedMembers, onAssignMembers, onClose } = props
	const [newAssignMembers, setNewAssignMembers] = useState<TSupportTicketAssignee[] | null>(
		assignMode === EAssignMode.Change ? [] : assignedMembers ?? []
	)

	const onSelectedMembers = (members: TSupportTicketAssignee[] | null) => {
		setNewAssignMembers(members ?? [])
	}

	const onSaveAssignMembers = () => {
		if (onAssignMembers) onAssignMembers(newAssignMembers ?? [])
		onClose()
	}

	return (
		<Dialog isOpen={true} toggle={onClose} w={540}>
			<HeaderAssignModal
				olderAssignedMembers={assignedMembers}
				assignMode={assignMode}
				assignRole={assignRole}
				assignedMembers={newAssignMembers}
				onClose={onClose}
			/>
			<BodyAssignModal
				olderAssignedMembers={assignedMembers}
				allowMultiple={allowMultiple}
				assignMode={assignMode}
				assignRole={assignRole}
				assignedMembers={newAssignMembers}
				onSelectedMembers={onSelectedMembers}
			/>
			<FooterAssignModal
				assignedMembers={newAssignMembers}
				onClose={onClose}
				onSaveAssignMembers={onSaveAssignMembers}
			/>
		</Dialog>
	)
}

export default AssigningMember
