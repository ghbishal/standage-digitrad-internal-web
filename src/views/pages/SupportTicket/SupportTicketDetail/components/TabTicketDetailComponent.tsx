import { useTranslation } from 'react-i18next'
import {
	useGetProjects,
	useGetPriorities,
	useGetStatuses,
	useGetTicketTypes,
	useUpdateTicket,
	useGetTicketByEncodedTicketId
} from '@/api'
import { useFetchOptions } from '../../hooks/useFetchOptions'
import { Button } from '@standage-jp/digitrad-ui/Control/Buttons/Button'
import SettingFormField from '@/views/common/components/SettingFormField'
import SettingFormProvider from '@/views/common/components/SettingFormProvider'
import { DEFAULT_EMPTY_STRING, getLangId, getLocalizedTitle } from '@/utilities'
import { SubmitHandler, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { InputField, SelectField, SingleValue } from '@/views/common/components/Fields'
import { schemaEditTicketDetail, EditTicketDetailFormValues } from './schema'
import { useEffect, useState, useMemo } from 'react'
import useHashSplit from '../hooks/useHashSplit'
import { checkGroupPermission } from '@/acl/usePermission'
import { DropdownOption } from '@standage-jp/digitrad-ui'
import { TTicketDetailWithMultilingualTitle } from '@/models'
import { useStatusFilterOptions } from '../hooks/useStatusFilterOptions'

const TabTicketDetail = () => {
	const { i18n, t } = useTranslation()
	const [isEditingDetail, setIsEditingDetail] = useState(false)

	const langId = getLangId(i18n.language)

	const optionProjects: DropdownOption[] = useFetchOptions(useGetProjects, langId)
	const optionPriorities: DropdownOption[] = useFetchOptions(useGetPriorities, langId)
	const optionStatuses: DropdownOption[] = useFetchOptions(useGetStatuses, langId)

	const optionTicketTypes: DropdownOption[] = useFetchOptions(useGetTicketTypes, langId)

	const { mutateAsync: updateTicket, isPending: isUpdatingTicket } = useUpdateTicket()
	const { encodedTicketId } = useHashSplit()
	const {
		data: ticket,
		isLoading: isLoadingTicket,
		isFetching: isFetchingTicket
	} = useGetTicketByEncodedTicketId(encodedTicketId)
	const ticketStatusId = ticket?.statusId

	const statusOptionsFiltered = useStatusFilterOptions(
		ticketStatusId,
		optionStatuses.map((status: DropdownOption) => ({
			id: Number(status.value),
			content: status.label,
			sortOrder: null
		})),
		(s: { id: number; content: string }) => s.id,
		(s: { id: number; content: string }) => s.content
	)

	// Get multilingual ticket data
	const ticketWithMultilang = ticket as TTicketDetailWithMultilingualTitle | undefined

	// Get localized title for display
	const displayTitle = useMemo(() => {
		if (!ticketWithMultilang) return DEFAULT_EMPTY_STRING
		return getLocalizedTitle(
			{
				title: ticketWithMultilang.title,
				titleEn: ticketWithMultilang.titleEn,
				titleJa: ticketWithMultilang.titleJa
			},
			langId
		)
	}, [ticketWithMultilang, langId])

	const {
		control,
		handleSubmit,
		formState: { isDirty },
		reset
	} = useForm<EditTicketDetailFormValues>({
		defaultValues: {
			title: displayTitle,
			status: ticket?.statusId,
			project: ticket?.projectId ?? undefined,
			priority: ticket?.priorityId ?? undefined,
			ticketType: ticket?.ticketTypeIds?.[0] ?? undefined
		},
		resolver: yupResolver(schemaEditTicketDetail)
	})

	useEffect(() => {
		if (isEditingDetail && ticket) {
			reset({
				title: displayTitle,
				status: ticket.statusId,
				project: ticket.projectId ?? undefined,
				priority: ticket.priorityId ?? undefined,
				ticketType: ticket?.ticketTypeIds?.[0] ?? undefined
			})
		}
	}, [isEditingDetail, ticket, reset, displayTitle])

	const handleSave: SubmitHandler<EditTicketDetailFormValues> = async values => {
		if (!isDirty || !ticketWithMultilang) {
			setIsEditingDetail(false)
			return
		}

		const { title, status, project, priority, ticketType } = values

		// Always send as 'title' field - backend will handle translation
		// Change `undefined` to `null` when updating ticket because `undefined` is not allowed in the API but in the dropdown options undefined is used to represent the default value
		const updatedTicket = {
			title,
			projectId: project ?? null,
			ticketTypeIds: ticketType ? [ticketType] : null,
			statusId: status,
			priorityId: priority ?? null
		}

		await updateTicket({ req: updatedTicket, encodedTicketId: ticketWithMultilang.encodedTicketId })
		setIsEditingDetail(false)
	}

	return (
		<div className='tw-p-6'>
			<div className='tw-flex tw-items-center tw-justify-between'>
				<h4 className='tw-text-lg tw-text-primary-strong2'>
					{isEditingDetail
						? t('ticket.ticket_detail.tab_right.page_title_edit_mode')
						: t('ticket.ticket_detail.tab_right.page_title_read_mode')}
				</h4>
			</div>
			<hr className='tw-my-6 tw-border-t-2 tw-border-dashed tw-border-trans-weak' />
			<div className='tw-space-y-6'>
				<div className='tw-flex tw-justify-end'>
					<Button
						className='tw-text-positive-normal'
						color='secondary'
						outline={true}
						onClick={isEditingDetail ? handleSubmit(handleSave) : () => setIsEditingDetail(true)}
						disabled={
							isUpdatingTicket || isLoadingTicket || isFetchingTicket || !checkGroupPermission('ticket', 'edit')
						}
					>
						{isEditingDetail ? 'Save' : 'Edit'}
					</Button>
				</div>
				<SettingFormProvider isOpenEdit={isEditingDetail} setIsOpenEdit={open => setIsEditingDetail(open)}>
					<div className='tw-w-full tw-max-w-[832px] tw-space-y-6'>
						{/* Title Input */}
						<SettingFormField
							label={t('ticket.ticket_detail.tab_right.title')}
							value={displayTitle}
							isVertical={true}
							className='tw-text-[15px]'
						>
							<InputField control={control} className='tw-text-base tw-text-positive-normal' name='title' />
						</SettingFormField>

						<div className='tw-grid tw-grid-cols-[1fr,1fr] tw-gap-6'>
							{/* Status Dropdown */}
							<SettingFormField
								label={t('ticket.ticket_detail.tab_right.status')}
								value={
									statusOptionsFiltered.find(
										(option: { value: number; label: string }) =>
											option.value.toString() === (ticket?.statusId ? ticket?.statusId?.toString() : null)
									)?.label ?? DEFAULT_EMPTY_STRING // value is included categorization (2) but it's filtered out in the dropdown
								}
								isVertical={true}
							>
								<SelectField control={control} name='status' options={statusOptionsFiltered} isInDialog={true} />
							</SettingFormField>

							{/* Priority Dropdown */}
							<SettingFormField
								label={t('ticket.ticket_detail.tab_right.priority')}
								value={
									optionPriorities.find(
										option => option.value === (ticket?.priorityId ? ticket?.priorityId?.toString() : null)
									)?.label ?? DEFAULT_EMPTY_STRING
								}
								isVertical={true}
							>
								<SelectField
									formatOptionLabel={SingleValue}
									control={control}
									name='priority'
									placeholder={t('ticket.add.form.priority.placeholder')}
									options={optionPriorities}
									isInDialog={true}
								/>
							</SettingFormField>
						</div>

						<div className='tw-grid tw-grid-cols-[1fr,1fr] tw-gap-6'>
							{/* Project Dropdown */}
							<SettingFormField
								label={t('ticket.ticket_detail.tab_right.project')}
								value={
									optionProjects.find(
										option => option.value === (ticket?.projectId ? ticket?.projectId?.toString() : null)
									)?.label ?? DEFAULT_EMPTY_STRING
								}
								isVertical={true}
							>
								<SelectField
									formatOptionLabel={SingleValue}
									control={control}
									name='project'
									options={optionProjects}
									placeholder={t('ticket.add.form.project.placeholder')}
									isInDialog={true}
								/>
							</SettingFormField>

							{/* Ticket Type Dropdown */}
							<SettingFormField
								label={t('ticket.ticket_detail.tab_right.ticket_type')}
								value={
									optionTicketTypes.find(
										option =>
											option.value === (ticket?.ticketTypeIds?.[0] ? ticket?.ticketTypeIds?.[0].toString() : null)
									)?.label ?? DEFAULT_EMPTY_STRING
								}
								isVertical={true}
							>
								<SelectField
									formatOptionLabel={SingleValue}
									control={control}
									name='ticketType'
									placeholder={t('ticket.add.form.ticket_type.placeholder')}
									options={optionTicketTypes}
									isInDialog={true}
								/>
							</SettingFormField>
						</div>
					</div>
				</SettingFormProvider>
			</div>
		</div>
	)
}

export default TabTicketDetail
