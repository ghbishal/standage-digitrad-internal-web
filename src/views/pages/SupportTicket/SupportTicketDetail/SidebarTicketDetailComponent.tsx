import { useMemo, useCallback, useState, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import dayjs from 'dayjs'
import {
	DEFAULT_EMPTY_STRING,
	getNameById,
	getColorClass,
	shouldShowOverdue,
	calculateOverdueAndGetText,
	useOnClickOutside,
	getLocalizedTitle,
	getOriginalTitle
} from '@/utilities'
import { useTicketDefinitions } from '../hooks/useTicketDefinitions'
import { LANGUAGE_ID } from '@/utilities/constants'
import AssignMemberComponent from './components/AssignMemberComponent'
import DetailRow from './components/DetailRow'
import LabelValueRow from './components/LabelValueRow'
import { useGetTicketByEncodedTicketId, useUpdateTicket, useUpdateTicketMembers } from '@/api/tickets'
import useHashSplit from './hooks/useHashSplit'
import { Bookmark, Check, Edit2, X } from 'react-feather'
import { InputField, SelectField, SingleValue } from '@/views/common/components/Fields'
import { SubmitHandler, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import {
	EditTicketTitleFormValues,
	schemaEditTicketTitle,
	EditStatusFormValues,
	schemaEditTicketStatus,
	schemaEditTicketMembersMemo,
	EditTicketMembersMemoFormValues,
	SchemaTicketFollowUpDateFormValues,
	schemaTicketFollowUpDate
} from './components/schema'
import Spinner from '@standage-jp/digitrad-ui/Atoms/Spinner'
import {
	STATUS_COLOR,
	STATUS_DISPLAY,
	STATUS_TYPE_ENUM
} from '@standage-jp/digitrad-ui/Atoms/StatusTransition/constants'
import classNames from 'classnames'
import { checkGroupPermission } from '@/acl/usePermission'
import { DatePicker } from '@standage-jp/digitrad-ui/Atoms/DatePicker'
import { Button } from '@standage-jp/digitrad-ui/Control/Buttons/Button'
import { useCurrentUser } from '@/api'
import {
	TGetMeResponseContent,
	TTicketDetail,
	TUpdateTicketMembersRequestContent,
	TTicketDetailWithMultilingualTitle
} from '@/models'
import StopFollowingModal from './components/StopFollowingModal'
import { socketInstance } from '@/configs/networkManager'
import AlertTriangleIconSvg from '@/assets/icon/alert-triangle.svg'
import { useStatusFilterOptions } from './hooks/useStatusFilterOptions'

const SidebarTicketDetailComponent = () => {
	const { i18n, t } = useTranslation()
	const [isEditingTitle, setIsEditingTitle] = useState(false)
	const [isInTicketMembers, setIsInTicketMembers] = useState(false)
	const [isOpenConfirmModal, setIsOpenConfirmModal] = useState(false)
	const [isLoadingButtonEditMemo, setIsLoadingButtonEditMemo] = useState(false)
	const [isLoadingButtonStopFollowing, setIsLoadingButtonStopFollowing] = useState(false)
	const [isLoadingDatePicker, setIsLoadingDatePicker] = useState(false)
	const datePickerRef = useRef<HTMLDivElement | null>(null)
	const [selectedDate, setSelectedDate] = useState<Date | null>(null)
	const [isOpenCustom, setIsOpenCustom] = useState(false)
	const { encodedTicketId } = useHashSplit()
	const { data: ticket, isLoading: isLoadingTicket, refetch } = useGetTicketByEncodedTicketId(encodedTicketId)
	const { data: currentUser } = useCurrentUser()
	const { mutateAsync: updateTicket, isPending: isLoading } = useUpdateTicket()
	const { mutateAsync: updateTicketMembers, isPending: isLoadingUpdateTicketMembers } = useUpdateTicketMembers()
	const langMap: Record<string, number> = { ja: LANGUAGE_ID.JA, en: LANGUAGE_ID.EN }
	const langId = langMap[i18n.language] || LANGUAGE_ID.JA
	const ticketStatusId = ticket?.statusId

	const { statuses, projects, priorities, ticketTypes } = useTicketDefinitions(langId)

	// Get multilingual ticket data
	const ticketWithMultilang = ticket as TTicketDetailWithMultilingualTitle | undefined

	// Get localized and original titles
	const displayTitle = useMemo(() => {
		if (!ticketWithMultilang) return ''
		return getLocalizedTitle(
			{
				title: ticketWithMultilang.title,
				titleEn: ticketWithMultilang.titleEn,
				titleJa: ticketWithMultilang.titleJa
			},
			langId
		)
	}, [ticketWithMultilang, langId])

	const originalTitle = useMemo(() => {
		if (!ticketWithMultilang) return null
		return getOriginalTitle(
			{
				title: ticketWithMultilang.title,
				titleEn: ticketWithMultilang.titleEn,
				titleJa: ticketWithMultilang.titleJa
			},
			langId
		)
	}, [ticketWithMultilang, langId])

	const projectName = useMemo(() => getNameById(projects, ticket?.projectId), [projects, ticket?.projectId])
	const priorityName = useMemo(() => getNameById(priorities, ticket?.priorityId), [priorities, ticket?.priorityId])
	const ticketTypeNames = useMemo(() => {
		return ticket?.ticketTypeIds?.length
			? ticket.ticketTypeIds.map(id => getNameById(ticketTypes, id))
			: DEFAULT_EMPTY_STRING
	}, [ticket?.ticketTypeIds, ticketTypes])

	const isTicketClosed =
		ticket?.statusId === STATUS_TYPE_ENUM.CLOSED_NOT_NEEDED ||
		ticket?.statusId === STATUS_TYPE_ENUM.CLOSED_RESOLVED ||
		ticket?.statusId === STATUS_TYPE_ENUM.CLOSED_SPLIT
	const closedAt = useMemo(
		() =>
			isTicketClosed && ticket?.updatedAt ? dayjs(ticket.updatedAt).format('YYYY/MM/DD HH:mm') : DEFAULT_EMPTY_STRING,
		[isTicketClosed, ticket?.updatedAt]
	)

	const followUpDateTimeOptions = useMemo(() => {
		const now = dayjs()
		return [
			{ label: t('ticket.ticket_detail.tab_left.follow_up_date.now'), value: now.format('YYYY-MM-DD HH:mm') },
			{
				label: t('ticket.ticket_detail.tab_left.follow_up_date.in', { time: '3h' }),
				value: now.add(3, 'hour').format('YYYY-MM-DD HH:mm')
			},
			{
				label: t('ticket.ticket_detail.tab_left.follow_up_date.in', { time: '6h' }),
				value: now.add(6, 'hour').format('YYYY-MM-DD HH:mm')
			},
			{
				label: t('ticket.ticket_detail.tab_left.follow_up_date.tomorrow_at', { time: '9AM' }),
				value: now.add(1, 'day').hour(9).minute(0).second(0).format('YYYY-MM-DD HH:mm')
			},
			{
				label: t('ticket.ticket_detail.tab_left.follow_up_date.tomorrow_at', { time: '2PM' }),
				value: now.add(1, 'day').hour(14).minute(0).second(0).format('YYYY-MM-DD HH:mm')
			},
			{
				label:
					t('ticket.ticket_detail.tab_left.follow_up_date.in', { time: '3' }) +
					t('ticket.ticket_detail.tab_left.overdue.days'),
				value: now.add(3, 'day').hour(9).minute(0).second(0).format('YYYY-MM-DD HH:mm')
			},
			{
				label:
					t('ticket.ticket_detail.tab_left.follow_up_date.in', { time: '1' }) +
					t('ticket.ticket_detail.tab_left.overdue.week'),
				value: now.add(1, 'week').hour(9).minute(0).second(0).format('YYYY-MM-DD HH:mm')
			},
			{
				label:
					t('ticket.ticket_detail.tab_left.follow_up_date.in', { time: '2' }) +
					t('ticket.ticket_detail.tab_left.overdue.weeks'),
				value: now.add(2, 'week').hour(9).minute(0).second(0).format('YYYY-MM-DD HH:mm')
			},
			{ label: t('ticket.ticket_detail.tab_left.follow_up_date.custom'), value: 'custom' }
		]
	}, [t])

	useEffect(() => {
		socketInstance.open()
		socketInstance.on('channel-topic-events', async value => {
			if (value?.events?.[0]?.eventPosted?.eventTypeId === 11) {
				await refetch()
			}
		})
	}, [])

	const ticketMemberUserLoggedInInfo = useMemo(() => {
		const assignee = ticket?.ticketMembers?.assignee
		if (assignee && assignee.uuid === currentUser?.uuid) {
			setIsInTicketMembers(true)
			return {
				isOverdued: assignee.followUpDate ? shouldShowOverdue(assignee.followUpDate) : false,
				followUpDate: assignee.followUpDate ? dayjs(assignee.followUpDate).format('YYYY-MM-DD HH:mm') : undefined,
				memo: assignee.memo || ''
			}
		}

		const otherMembers = ticket?.ticketMembers?.otherMembers
		if (otherMembers?.length) {
			const member = otherMembers.find(m => m.uuid === currentUser?.uuid)
			if (member) {
				setIsInTicketMembers(true)
				return {
					isOverdued: member.followUpDate ? shouldShowOverdue(member.followUpDate) : false,
					followUpDate: member.followUpDate ? dayjs(member.followUpDate).format('YYYY-MM-DD HH:mm') : undefined,
					memo: member.memo || ''
				}
			}
		}
		setIsInTicketMembers(false)
		return undefined
	}, [ticket, currentUser?.uuid])

	const { control: controlSelectFollowUpDate } = useForm<SchemaTicketFollowUpDateFormValues>({
		values: {
			followUpDate: ticketMemberUserLoggedInInfo?.followUpDate || ''
		},
		resolver: yupResolver(schemaTicketFollowUpDate)
	})

	const { control: controlEditTicketMembersMemo, handleSubmit: handleSubmitEditMemo } =
		useForm<EditTicketMembersMemoFormValues>({
			values: {
				memo: ticketMemberUserLoggedInInfo?.memo || ''
			},
			resolver: yupResolver(schemaEditTicketMembersMemo)
		})

	const handleSubmitEditTicketMembersMemo: SubmitHandler<EditTicketMembersMemoFormValues> = useCallback(
		async values => {
			if (!ticket || !currentUser) return

			const updatedTicketMembers = buildUpdatedTicketMembers(ticket, currentUser, undefined, values.memo)
			setIsLoadingButtonEditMemo(true)
			try {
				await updateTicketMembers({
					req: updatedTicketMembers,
					encodedTicketId: ticket.encodedTicketId
				})
			} finally {
				setIsLoadingButtonEditMemo(false)
			}
		},
		[ticket, currentUser, updateTicketMembers]
	)

	const {
		control,
		handleSubmit,
		formState: { isDirty }
	} = useForm<EditTicketTitleFormValues>({
		values: {
			title: displayTitle
		},
		resolver: yupResolver(schemaEditTicketTitle)
	})

	const handleSubmitEditTitle: SubmitHandler<EditTicketTitleFormValues> = useCallback(
		async values => {
			if (!ticketWithMultilang || !isDirty) {
				if (!isDirty) setIsEditingTitle(false)
				return
			}

			// Always send as 'title' field - backend will handle translation
			const updatedTicket = {
				title: values.title
			}

			await updateTicket({ req: updatedTicket, encodedTicketId: ticketWithMultilang.encodedTicketId })
			setIsEditingTitle(false)
		},
		[isDirty, ticketWithMultilang, updateTicket]
	)

	const statusOptionsFiltered = useStatusFilterOptions(
		ticketStatusId,
		statuses,
		(s: { id: number; content: string }) => s.id,
		(s: { id: number; content: string }) => s.content
	)

	const {
		control: controlEditStatus,
		watch,
		formState: { isDirty: isDirtyStatus },
		handleSubmit: handleSubmitEditStatus
	} = useForm<EditStatusFormValues>({
		values: {
			status: ticket?.statusId ?? STATUS_TYPE_ENUM.NEW
		},
		resolver: yupResolver(schemaEditTicketStatus)
	})

	const formStatus = watch('status')
	const statusColor = useMemo(() => {
		return STATUS_COLOR[STATUS_DISPLAY[formStatus as STATUS_TYPE_ENUM]?.color]
	}, [formStatus])

	const onSubmitEditStatus: SubmitHandler<EditStatusFormValues> = useCallback(
		async values => {
			if (!ticket || ticket.statusId === values.status) {
				return
			}
			const updatedTicket = {
				statusId: values.status
			}

			await updateTicket({
				req: updatedTicket,
				encodedTicketId: ticket.encodedTicketId
			})
		},
		[ticket, updateTicket]
	)

	const buildUpdatedTicketMembers = (
		ticket: TTicketDetail,
		currentUser: TGetMeResponseContent,
		followUpDate?: string | null,
		memo?: string | null
	): TUpdateTicketMembersRequestContent => {
		const updated: TUpdateTicketMembersRequestContent = {}

		const assignee = ticket?.ticketMembers?.assignee
		if (assignee && assignee.uuid === currentUser.uuid) {
			updated.assignee = {
				userUuid: currentUser.uuid,
				followUpDate,
				memo: memo ?? undefined
			}
		}

		const otherMembers = ticket?.ticketMembers?.otherMembers
		if (otherMembers?.some(m => m.uuid === currentUser.uuid)) {
			updated.otherMembers = otherMembers.map(m => ({
				userUuid: m.uuid,
				followUpDate: m.uuid === currentUser.uuid ? followUpDate : m.followUpDate,
				memo: m.uuid === currentUser.uuid ? memo ?? undefined : m.memo ?? undefined
			}))
		}

		return updated
	}

	const onClick = () => {
		if (!ticket || !currentUser) return

		setIsOpenConfirmModal(true)
	}

	const onClickSubmitMemo = handleSubmitEditMemo(handleSubmitEditTicketMembersMemo)

	const onSelectFollowUpDate = useCallback(
		async (value: string) => {
			if (!ticket || !currentUser) return
			if (value === 'custom') {
				setIsOpenCustom(true)
			} else {
				setIsLoadingDatePicker(true)
				setIsOpenCustom(false)

				const formattedDate = dayjs(value).format('YYYY-MM-DD HH:mmZ')
				const updatedTicketMembers = buildUpdatedTicketMembers(ticket, currentUser, formattedDate)

				await updateTicketMembers({
					req: updatedTicketMembers,
					encodedTicketId: ticket.encodedTicketId
				})
				setIsLoadingDatePicker(false)
				setSelectedDate(null)
			}
		},
		[ticket, currentUser, updateTicketMembers]
	)

	const onHandleCloseDatePicker = useCallback(
		async (dates: Date[]) => {
			if (!ticket || !currentUser || !dates.length) return

			const formattedDate = dayjs(dates[0]).format('YYYY-MM-DD HH:mmZ')
			const formattedCurrentFollowUpDate = dayjs(ticketMemberUserLoggedInInfo?.followUpDate).format('YYYY-MM-DD HH:mmZ')

			if (formattedDate === formattedCurrentFollowUpDate) {
				setIsOpenCustom(false)
				return
			}
			setIsLoadingDatePicker(true)
			const updatedTicketMembers = buildUpdatedTicketMembers(ticket, currentUser, formattedDate)

			try {
				await updateTicketMembers({
					req: updatedTicketMembers,
					encodedTicketId: ticket.encodedTicketId
				})
			} finally {
				setIsOpenCustom(false)
				setIsLoadingDatePicker(false)
			}
		},
		[ticket, currentUser, updateTicketMembers, ticketMemberUserLoggedInInfo?.followUpDate]
	)

	const handleClickOutsideDatePicker = useCallback(() => {
		if (selectedDate) {
			onHandleCloseDatePicker([selectedDate])
		}

		setIsOpenCustom(false)
	}, [selectedDate, onHandleCloseDatePicker, setIsOpenCustom])

	useOnClickOutside(datePickerRef, handleClickOutsideDatePicker)

	const onConfirmClose = useCallback(() => {
		setIsOpenConfirmModal(false)
	}, [setIsOpenConfirmModal])

	const onConfirm = useCallback(async () => {
		if (!ticket || !currentUser) return
		const updatedTicketMembers = buildUpdatedTicketMembers(ticket, currentUser, null)
		setIsLoadingButtonStopFollowing(true)
		try {
			await updateTicketMembers({ req: updatedTicketMembers, encodedTicketId: ticket.encodedTicketId })
		} finally {
			setSelectedDate(null)
			setIsLoadingButtonStopFollowing(false)
			setIsOpenConfirmModal(false)
		}
	}, [ticket, currentUser, updateTicketMembers])

	useEffect(() => {
		if (formStatus && isDirtyStatus) {
			handleSubmitEditStatus(onSubmitEditStatus)()
		}
	}, [formStatus, handleSubmitEditStatus, isDirtyStatus, onSubmitEditStatus])

	return (
		<div className='tw-flex tw-h-full tw-w-[384px] tw-flex-col tw-overflow-y-auto'>
			<div className='tw-px-6 tw-py-4'>
				<h3 className='tw-mb-4 tw-text-h3 tw-text-primary-strong2'>{t('ticket.common.title')}</h3>
				{isEditingTitle ? (
					<form className='tw-flex tw-justify-between tw-gap-2' onSubmit={handleSubmit(handleSubmitEditTitle)}>
						<InputField control={control} className='tw-w-full' name='title' />{' '}
						<button
							disabled={isLoadingTicket || isLoading || !checkGroupPermission('ticket', 'edit')}
							className='tw-top-0 tw-text-positive-weak'
							type='submit'
						>
							{isLoading || isLoadingTicket ? <Spinner color='#f8951d' type='border' size='sm' /> : <Check size={16} />}
						</button>
						<button
							disabled={isLoadingTicket || isLoading || !checkGroupPermission('ticket', 'edit')}
							className='tw-top-0 tw-text-positive-weak'
							type='button'
							onClick={() => setIsEditingTitle(false)}
						>
							<X size={16} />
						</button>
					</form>
				) : (
					<div className='tw-flex tw-items-start tw-justify-between tw-gap-2'>
						<p
							className='tw-line-clamp-2 tw-overflow-hidden tw-break-words tw-break-all tw-text-lg tw-text-positive-strong'
							title={originalTitle || undefined}
						>
							{displayTitle}
						</p>
						<button
							className={classNames('tw-top-0 tw-text-positive-weak', {
								'tw-opacity-50': !checkGroupPermission('ticket', 'edit')
							})}
							onClick={() => setIsEditingTitle(true)}
							disabled={!checkGroupPermission('ticket', 'edit')}
						>
							<Edit2 size={16} />
						</button>
					</div>
				)}
			</div>
			<form onSubmit={handleSubmitEditStatus(onSubmitEditStatus)}>
				<SelectField
					formatOptionLabel={SingleValue}
					options={statusOptionsFiltered}
					control={controlEditStatus}
					name='status'
					isLoading={isLoading || isLoadingTicket}
					isSearchable={false}
					isDisabled={isLoading || isLoadingTicket || !checkGroupPermission('ticket', 'edit')}
					className={classNames(statusColor.bg)}
					classNames={{
						control: () =>
							'!tw-text-white !tw-rounded-none !tw-border-none !tw-cursor-pointer !tw-shadow-focusThinWeakSecondary !tw-bg-[transparent]',
						singleValue: () => '!tw-text-white',
						valueContainer: () => '!tw-justify-center',
						menu: () => '!tw-rounded-none !tw-mt-0',
						indicatorsContainer: () => '!tw-text-white'
					}}
					isInDialog={true}
				/>
			</form>
			<div className='tw-grid tw-gap-y-[12px] tw-border-b tw-border-solid tw-border-trans-muted tw-px-6 tw-py-4 tw-text-[13px]'>
				<DetailRow
					label={t('ticket.ticket_detail.tab_left.project')}
					value={projectName}
					valueClassName={classNames('tw-font-bold tw-border', getColorClass('project', ticket?.projectId))}
				/>
				<DetailRow
					label={t('ticket.ticket_detail.tab_left.ticket_type')}
					value={ticketTypeNames}
					valueClassName={classNames('tw-font-bold tw-border', getColorClass('ticketType', ticket?.ticketTypeIds?.[0]))}
				/>
				<DetailRow
					label={t('ticket.ticket_detail.tab_left.opened')}
					value={ticket?.createdAt ? dayjs(ticket.createdAt).format('YYYY/MM/DD HH:mm') : DEFAULT_EMPTY_STRING}
					valueClassName='tw-text-positive-normal'
				/>
				<DetailRow
					label={t('ticket.ticket_detail.tab_left.closed')}
					value={closedAt}
					valueClassName='tw-text-positive-normal'
				/>
				<DetailRow
					label={t('ticket.ticket_detail.tab_left.ticket')}
					value={encodedTicketId}
					valueClassName='tw-text-positive-normal'
				/>
			</div>
			<div className='tw-border-b tw-border-solid tw-border-trans-muted tw-px-6 tw-py-4 '>
				<AssignMemberComponent ticket={ticket} />
			</div>
			<div className='tw-flex tw-h-full tw-w-[384px] tw-flex-col'>
				<LabelValueRow
					label={t('ticket.ticket_detail.tab_left.priority')}
					value={priorityName}
					valueClassName={classNames('tw-font-bold', getColorClass('priority', ticket?.priorityId))}
				/>
				{isInTicketMembers && (
					<div className='tw-p-6 tw-text-base'>
						<h3 className='tw-pb-1 tw-font-bold tw-text-positive-normal'>
							{t('ticket.ticket_detail.tab_left.memo_and_follow_up')}
						</h3>
						{!ticketMemberUserLoggedInInfo?.isOverdued ? (
							<div className='tw-flex tw-flex-row tw-items-center tw-pb-1'>
								<Bookmark
									size={16}
									className={classNames('', {
										'tw-text-positive-normal': !ticketMemberUserLoggedInInfo?.followUpDate,
										'tw-fill-primary-base tw-text-primary-base': ticketMemberUserLoggedInInfo?.followUpDate
									})}
								></Bookmark>
								<span className='tw-text-positive-normal'>
									{t('ticket.ticket_detail.tab_left.follow_up')}
									{ticketMemberUserLoggedInInfo?.followUpDate ?? '––––/––/––'}
								</span>
							</div>
						) : (
							<div className='tw-flex tw-flex-row tw-gap-1 tw-pb-1'>
								<img src={AlertTriangleIconSvg} alt='alert icon' className='tw-h-full tw-w-[16px]' />
								<span className='tw-text-positive-normal'>
									{calculateOverdueAndGetText(ticketMemberUserLoggedInInfo?.followUpDate || '')}
								</span>
							</div>
						)}

						<div className='tw-flex tw-flex-row tw-gap-3'>
							<div className='tw-flex tw-flex-1 tw-flex-col'>
								<SelectField
									options={followUpDateTimeOptions}
									control={controlSelectFollowUpDate}
									onChange={newValue => {
										const value = (newValue as { value?: string })?.value ?? ''
										onSelectFollowUpDate(value)
									}}
									name='followUpDate'
									placeholder={'––––/––/––'}
									isLoading={isLoading || isLoadingTicket || isLoadingDatePicker}
									value={[
										{
											label: selectedDate
												? dayjs(selectedDate).format('YYYY-MM-DD HH:mm')
												: ticketMemberUserLoggedInInfo?.followUpDate || '––––/––/––',
											value: ticketMemberUserLoggedInInfo?.followUpDate || '––––/––/––'
										}
									]}
									isSearchable={false}
									isInDialog={true}
									styles={{
										control: provided => ({
											...provided,
											fontSize: 13
										})
									}}
								/>
							</div>
							{ticketMemberUserLoggedInInfo?.followUpDate && (
								<Button
									color='secondary'
									outline
									size='md'
									className='tw-items-center tw-border tw-border-border-default tw-text-center tw-text-positive-weak'
									onClick={onClick}
									isLoading={isLoadingUpdateTicketMembers && isLoadingButtonStopFollowing}
								>
									{t('ticket.common.btn.stop_following')}
								</Button>
							)}
						</div>
						{isOpenCustom && (
							<div className='tw-pr-2 tw-pt-2 tw-text-positive-weak' ref={datePickerRef}>
								<DatePicker
									options={{
										dateFormat: 'Y-m-d H:i',
										enableTime: true,
										inline: true,
										minDate: dayjs().second(0).millisecond(0).toDate()
									}}
									placeholder='––––/––/––'
									size='lg'
									value={ticketMemberUserLoggedInInfo?.followUpDate}
									onClose={onHandleCloseDatePicker}
									onValueUpdate={(dates: Date[]) => {
										if (!dates.length) return

										setSelectedDate(dates[0])
									}}
									wrapperClassName='[&_.flatpickr-calendar]:tw-w-full [&_.flatpickr-innerContainer]:tw-justify-center'
									hidden
								/>
							</div>
						)}
						<form onSubmit={handleSubmitEditMemo(handleSubmitEditTicketMembersMemo)}>
							<div>
								<div className='tw-flex tw-flex-row tw-pb-1 tw-pt-3'>
									<Edit2 size={16} className='tw-text-positive-normal' />
									<h3 className='tw-px-2 tw-text-positive-normal'>{t('ticket.ticket_detail.tab_left.memo')}</h3>
								</div>
								<div>
									<InputField
										inputClassName='tw-min-h-[500px] tw-text-positive-normal !tw-text-base'
										control={controlEditTicketMembersMemo}
										name='memo'
										type='textarea'
									/>
								</div>
								<div className='tw-flex tw-justify-end tw-py-3'>
									<Button
										color='primary'
										size='md'
										className='tw-flex tw-min-w-[50px] tw-items-center tw-border'
										onClick={onClickSubmitMemo}
										isLoading={isLoadingUpdateTicketMembers && isLoadingButtonEditMemo}
									>
										{ticketMemberUserLoggedInInfo?.memo ? t('ticket.common.btn.update') : t('ticket.common.btn.add')}
									</Button>
								</div>
							</div>
						</form>
					</div>
				)}
			</div>
			<StopFollowingModal
				isOpen={isOpenConfirmModal}
				onClose={() => {
					onConfirmClose()
				}}
				onConfirm={onConfirm}
				title={t('ticket.common.btn.stop_following')}
				message={t('ticket.message.confirm.stop_following')}
				confirmText={t('ticket.common.btn.stop_following')}
				cancelText={t('common.cancel')}
				width={400}
				isLoadingConfirmButton={isLoadingUpdateTicketMembers}
			/>
		</div>
	)
}

export default SidebarTicketDetailComponent
