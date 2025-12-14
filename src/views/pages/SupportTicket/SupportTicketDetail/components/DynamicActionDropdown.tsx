import { forwardRef, HTMLAttributes, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { MoreVertical } from 'react-feather'
import { EAssignRole, Status } from '../../type'

type TDynamicActionDropdownRef = HTMLDivElement

interface IButtonConfig {
	condition: boolean
	content: string
	className: string
	onClick?: () => void
}

interface IDynamicActionDropdownProps extends HTMLAttributes<HTMLDivElement> {
	className?: string
	isMoreVisible: boolean
	status: Status
	role: EAssignRole
	memberCount: number
	onClick?: () => void
	onAssignNew?: () => void
	onUpdateMain?: () => void
	onRemove?: (memberUuid?: string) => void
	isSubList?: boolean
	isAssignedToCurrentUser?: boolean
	onAssignToSelf?: () => void
}

const BUTTON_BASE_CLASSES = 'tw-flex tw-h-10 tw-w-full tw-items-center tw-px-4 tw-text-sm'
const HOVER_CLASSES = 'hover:tw-bg-option-hover'
const DANGER_CLASSES = 'tw-text-danger-strong1'

const canAssignNew = (status: Status, memberCount: number) => status === Status.ASSIGN && memberCount === 0

const canAssignToSelf = (status: Status, role: EAssignRole, isAssignedToCurrentUser?: boolean) => {
	return status === Status.ASSIGN && role === EAssignRole.Assignee && !!isAssignedToCurrentUser
}

const canUpdateMain = (status: Status, role: EAssignRole, memberCount: number) =>
	status !== Status.REMOVE && role !== EAssignRole.Assignee && memberCount >= 1

const canRemoveMembership = (status: Status, isSubList?: boolean) => status === Status.REMOVE && !!isSubList

const canEditMain = (status: Status, role: EAssignRole) => status === Status.EDIT && role === EAssignRole.Assignee

const DropdownButton: React.FC<{
	content: string
	className?: string
	onClick?: () => void
}> = ({ content, className, onClick }) => (
	<button type='button' className={`${BUTTON_BASE_CLASSES} ${className}`} onClick={onClick}>
		<span>{content}</span>
	</button>
)

export const DynamicActionDropdown = forwardRef<TDynamicActionDropdownRef, IDynamicActionDropdownProps>(
	(
		{
			isMoreVisible,
			status,
			role,
			memberCount,
			className = '',
			isSubList,
			onClick,
			onAssignNew,
			onUpdateMain,
			onRemove,
			isAssignedToCurrentUser,
			onAssignToSelf,
			...restProps
		},
		ref
	) => {
		const { t } = useTranslation()

		const buttonConfigs = useMemo<IButtonConfig[]>(
			() => [
				{
					condition: !!canAssignNew(status, memberCount),
					content: t('ticket.ticket_detail.tab_left.assign_member.allocation'),
					className: HOVER_CLASSES,
					onClick: onAssignNew
				},
				{
					condition: !!canAssignToSelf(status, role, isAssignedToCurrentUser) && !isAssignedToCurrentUser,
					content: t('ticket.ticket_detail.tab_left.assign_member.assign_to_self'),
					className: HOVER_CLASSES,
					onClick: onAssignToSelf
				},
				{
					condition: !!canEditMain(status, role),
					content: t('ticket.ticket_detail.tab_left.assign_member.update'),
					className: HOVER_CLASSES,
					onClick: onUpdateMain
				},
				{
					condition: !!(canEditMain(status, role) && !isAssignedToCurrentUser),
					content: t('ticket.ticket_detail.tab_left.assign_member.change_to_self'),
					className: HOVER_CLASSES,
					onClick: onAssignToSelf
				},
				{
					condition: !!canRemoveMembership(status, isSubList),
					content: t('ticket.ticket_detail.tab_left.assign_member.remove_membership'),
					className: `${DANGER_CLASSES} ${HOVER_CLASSES}`,
					onClick: onRemove
				},
				// {
				// 	condition: !!canUpdateMain(status, role, memberCount),
				// 	content: t('ticket.ticket_detail.tab_left.assign_member.update_main_member'),
				// 	className: HOVER_CLASSES,
				// 	onClick: onUpdateMain
				// },
				{
					condition: !!canUpdateMain(status, role, memberCount),
					content: t('ticket.ticket_detail.tab_left.assign_member.remove_membership'),
					className: `${DANGER_CLASSES} ${HOVER_CLASSES}`,
					onClick: onRemove
				}
			],
			[
				status,
				role,
				memberCount,
				isSubList,
				isAssignedToCurrentUser,
				onAssignNew,
				onAssignToSelf,
				onUpdateMain,
				onRemove,
				t
			]
		)

		return (
			<div
				ref={ref}
				{...restProps}
				className={`tw-relative tw-flex tw-h-6 tw-w-6 tw-items-center tw-justify-center tw-rounded-full ${className}`}
			>
				<button
					type='button'
					onClick={onClick}
					className='tw-flex tw-h-full tw-w-full tw-items-center tw-justify-center tw-rounded-full hover:tw-bg-option-hover'
				>
					<MoreVertical size={16} color='#0109134D' className={isMoreVisible ? 'tw-opacity-100' : 'tw-opacity-50'} />
				</button>
				{isMoreVisible && (
					<div className='tw-absolute tw-right-0 tw-top-8 tw-z-10 tw-flex tw-w-48 tw-flex-col tw-rounded-md tw-bg-negative-strong tw-shadow-dropdown'>
						{buttonConfigs
							.filter(({ condition }) => condition)
							.map(({ content, className, onClick }, index) => (
								<DropdownButton key={index} content={content} className={className} onClick={onClick} />
							))}
					</div>
				)}
			</div>
		)
	}
)
