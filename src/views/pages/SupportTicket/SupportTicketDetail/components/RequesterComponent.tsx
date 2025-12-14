import { FC } from 'react'
import UserAvatar from '@standage-jp/digitrad-ui/Molecules/UserAvatar'
import { useTranslation } from 'react-i18next'
import { TSupportTicketAssignee } from '@/models'

interface RequesterProps {
	requester: TSupportTicketAssignee | undefined | null
}

const Requester: FC<RequesterProps> = ({ requester }) => {
	const { t } = useTranslation()

	if (!requester) return null

	return (
		<div className='tw-group tw-flex tw-items-center tw-justify-start tw-space-x-4'>
			<div className='tw-h-4 tw-w-4' />
			<p className='tw-text-md tw-w-20 tw-text-end tw-text-[13px]'>
				{t('ticket.ticket_detail.tab_left.assign_member.requester')}
			</p>
			<div className='tw-flex tw-grow tw-items-center tw-space-x-1.5 tw-text-positive-strong'>
				<UserAvatar
					avatarSize={28}
					avatar={requester.photo || ''}
					firstName={requester.firstName}
					lastName={requester.lastName}
					showCompany
					companyName={requester.company?.companyName}
				/>
			</div>
		</div>
	)
}

export default Requester
