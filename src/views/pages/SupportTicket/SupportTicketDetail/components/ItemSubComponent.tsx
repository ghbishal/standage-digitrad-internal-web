import { FC, useRef, useState } from 'react'
import UserAvatar from '@standage-jp/digitrad-ui/Molecules/UserAvatar'
import { useHover, useOnClickOutside } from '@/utilities'
import { DynamicActionDropdown } from './DynamicActionDropdown'
import { EAssignRole, Status } from '@/views/pages/SupportTicket/type'
import Tooltip from '@standage-jp/digitrad-ui/Atoms/Tooltip'
import { useTranslation } from 'react-i18next'
import dayjs from 'dayjs'

interface ItemSubComponentProps {
	firstName: string
	lastName: string
	companyName: string
	memberUuid: string
	status: Status.ASSIGN | Status.REMOVE
	role: EAssignRole
	followUpDate?: string
	memberAccount?: number
	onRemove: () => void
}

const ItemSubComponent: FC<ItemSubComponentProps> = ({
	firstName,
	lastName,
	companyName,
	status,
	role,
	followUpDate,
	memberAccount,
	onRemove
}) => {
	const ref = useRef<HTMLDivElement | null>(null)
	const dropdownRef = useRef<HTMLDivElement | null>(null)
	const [isMoreVisible, setIsMoreVisible] = useState(false)
	useOnClickOutside(dropdownRef, () => setIsMoreVisible(false))
	const isHover = useHover(ref)
	const { t } = useTranslation()

	const handleMoreClick = () => {
		setIsMoreVisible(!isMoreVisible)
	}

	return (
		<div ref={ref} className='tw-flex tw-items-center tw-justify-start tw-gap-4 tw-py-1'>
			<div className='tw-w-[6.25rem]' />
			<div className='tw-grow'>
				<Tooltip
					disabled={!followUpDate}
					content={`${t('ticket.common.follow_up')}: ${dayjs(followUpDate).format('YYYY-MM-DD HH:mm')}`}
				>
					<div>
						<UserAvatar
							avatarSize={28}
							avatar={''}
							firstName={firstName}
							lastName={lastName}
							showCompany
							companyName={companyName}
						/>
					</div>
				</Tooltip>
			</div>

			{(isHover || isMoreVisible) && (
				<DynamicActionDropdown
					ref={dropdownRef}
					isMoreVisible={isMoreVisible}
					onClick={handleMoreClick}
					onRemove={onRemove}
					role={role}
					status={status}
					isSubList={true}
					memberCount={memberAccount || 0}
				/>
			)}
		</div>
	)
}

export default ItemSubComponent
