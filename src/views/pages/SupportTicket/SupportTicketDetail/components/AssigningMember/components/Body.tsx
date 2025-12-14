import { ChangeEvent, useEffect, useMemo, useState, FC } from 'react'
import { HelpCircle, X } from 'react-feather'
import { Trans, useTranslation } from 'react-i18next'
import UserAvatar from '@standage-jp/digitrad-ui/Molecules/UserAvatar'
import Spinner from '@standage-jp/digitrad-ui/Atoms/Spinner'
import { EAssignRole, TAssignMode, TAssignRole, EAssignMode } from '@/views/pages/SupportTicket/type'
import { useGetUsers } from '@/api/users'
import { TSupportTicketAssignee, TUserDetail } from '@/models'
import { TicketMemberType } from '@/utilities/constants/ticket'

const { REACT_APP_STANDAGE_COMPANY_SID } = import.meta.env

interface BodyAssignModalProps {
	assignMode: TAssignMode
	allowMultiple?: boolean
	assignedMembers?: TSupportTicketAssignee[] | null
	olderAssignedMembers?: TSupportTicketAssignee[] | null
	assignRole: TAssignRole
	onSelectedMembers?: (members: TSupportTicketAssignee[] | null) => void
}

const BodyAssignModal: FC<BodyAssignModalProps> = ({
	assignMode,
	allowMultiple,
	assignedMembers,
	olderAssignedMembers,
	assignRole,
	onSelectedMembers
}) => {
	const [newAssignMembers, setNewAssignMembers] = useState<TSupportTicketAssignee[] | null>(assignedMembers ?? [])

	const { t } = useTranslation()

	const [userSearch, setUserSearch] = useState<string>('')
	const [debouncedSearch, setDebouncedSearch] = useState<string>(userSearch)
	const DEBOUNCE_DELAY = 700

	// Debounce the search input to avoid excessive refetch
	useEffect(() => {
		const handler = setTimeout(() => {
			setDebouncedSearch(userSearch)
		}, DEBOUNCE_DELAY)

		return () => {
			clearTimeout(handler)
		}
	}, [userSearch])

	useEffect(() => {
		setNewAssignMembers(assignedMembers ?? [])
		return () => {}
	}, [assignedMembers])

	useEffect(() => {
		if (onSelectedMembers) onSelectedMembers(newAssignMembers)
		return () => {}
	}, [newAssignMembers, onSelectedMembers])

	// Adjust queryParams to prevent fetching when debouncedSearch is empty
	const queryParams = useMemo(() => {
		if (!debouncedSearch) return null // Return null when there's no search term

		const params: {
			nameOrEmailPartial: string
			limit: number
			orgUnitSid?: string
		} = {
			nameOrEmailPartial: debouncedSearch,
			limit: 20
		}

		// Only add orgUnitSid if assignRole is not Requester
		if (assignRole !== EAssignRole.Requester) {
			params.orgUnitSid = REACT_APP_STANDAGE_COMPANY_SID
		}

		return params
	}, [debouncedSearch, assignRole])

	// Use useGetUsers only when queryParams is not null
	const { data, isLoading } = useGetUsers(
		{
			includeCompany: true,
			includeCompanyRoles: false,
			includeCompanyIndustryInfo: false,
			includeCompanySizeInfo: false,
			includeCompanyCountryInfo: false,
			...(queryParams ?? {})
		},
		{ enabled: !!queryParams }
	)

	const users = useMemo(() => {
		if (!data) return null
		return data.pages.flatMap(page => page.rows)
	}, [data])

	const handleSearchUser = (e: ChangeEvent<HTMLInputElement>) => {
		setUserSearch(e.target.value)
	}

	const handleClearSearch = () => {
		setUserSearch('')
	}

	const handleSelectUser = (user: TUserDetail) => {
		let newMembers = [...(newAssignMembers ?? [])]
		const userData: TSupportTicketAssignee = {
			...user,
			company: user.company ?? null,
			type: TicketMemberType.ASSIGNEE
		}

		if (assignMode === EAssignMode.Change) {
			if (newMembers.length === 0) {
				newMembers = [userData]
			} else {
				newMembers[0] = userData
			}
		} else {
			const find = newMembers.find(u => u.uuid === user.uuid)
			if (find) {
				newMembers = newMembers.filter(u => u.uuid !== user.uuid)
			} else {
				if (allowMultiple && newMembers.length) {
					newMembers = [...newMembers, userData]
				} else {
					newMembers = [userData]
				}
			}
		}

		setNewAssignMembers(newMembers)
	}

	const isUserSelected = (uuid: string): boolean => {
		return newAssignMembers ? newAssignMembers?.some(user => user.uuid === uuid) : false
	}

	const isOlderMember = (uuid: string): boolean => {
		return olderAssignedMembers ? olderAssignedMembers?.some(user => user.uuid === uuid) : false
	}

	const getUserButtonStyle = (uuid: string): string => {
		const baseStyle =
			'focus-visible:tw-ring-blue-500 tw-rounded tw-px-2 tw-py-1 tw-text-left focus-visible:tw-outline-none focus-visible:tw-ring-2 '
		if (isOlderMember(uuid)) {
			return baseStyle + 'tw-bg-secondary-base tw-opacity-50 tw-cursor-not-allowed'
		}
		if (isUserSelected(uuid)) {
			return baseStyle + 'tw-bg-option-active'
		}

		return baseStyle + 'tw-bg-[#f6f7f9] hover:tw-bg-option-hover2'
	}

	return (
		<div className='tw-flex tw-h-[16.25rem] tw-flex-col tw-gap-4 tw-p-6'>
			<div className='tw-flex tw-items-center tw-justify-center'>
				<div className='tw-relative tw-w-[16.25rem]'>
					<input
						className='tw-flex tw-w-full tw-rounded tw-border tw-border-input-border-default tw-py-2.5 tw-pl-3 tw-pr-[30px] tw-text-lg tw-outline-none placeholder:tw-text-positive-placeholder focus:tw-border-input-border-active focus:tw-shadow-focusThickWeakPrimary'
						placeholder={t('ticket.ticket_detail.ticket_modal.assign_member.body.search_placeholder')}
						onChange={handleSearchUser}
						value={userSearch}
					/>
					<button
						className='tw-absolute tw-right-2.5 tw-top-1/2 tw-flex tw-h-4 tw-w-4 -tw-translate-y-1/2 tw-items-center tw-justify-center'
						onClick={handleClearSearch}
					>
						<X size={16} color={!userSearch ? '#0d172633' : '#0d172680'} />
					</button>
				</div>
			</div>
			<div className='tw-h-full tw-overflow-y-auto'>
				{isLoading ? (
					<div className='tw-flex tw-items-center tw-justify-center'>
						<Spinner type='feather' size='md' color='#F8951D' />
					</div>
				) : (
					<div className='tw-flex tw-flex-row tw-flex-wrap tw-gap-2'>
						{!isLoading && data && debouncedSearch && (!users || users.length === 0) && (
							<div className='tw-flex tw-w-full tw-flex-col tw-items-center tw-justify-center tw-gap-2'>
								<HelpCircle size={32} color='#0d17264d' />
								<p className='tw-text-center tw-text-base tw-text-positive-muted'>
									<Trans>
										{assignRole === EAssignRole.Assignee
											? t('ticket.ticket_detail.ticket_modal.assign_member.body.no_pic_user')
											: t('ticket.ticket_detail.ticket_modal.assign_member.body.no_user')}
									</Trans>
								</p>
							</div>
						)}
						{debouncedSearch &&
							users?.map(user => (
								<button
									className={getUserButtonStyle(user.uuid)}
									key={user.uuid}
									onClick={() => handleSelectUser(user)}
									disabled={isOlderMember(user.uuid)}
								>
									<UserAvatar
										avatarSize={28}
										avatar={user.photo ?? ''}
										showCompany={true}
										showName={true}
										firstName={user.firstName}
										lastName={user.lastName}
										companyName={user.company?.companyName ?? 'Unknown Company'}
									/>
								</button>
							))}
					</div>
				)}
			</div>
		</div>
	)
}

export default BodyAssignModal
