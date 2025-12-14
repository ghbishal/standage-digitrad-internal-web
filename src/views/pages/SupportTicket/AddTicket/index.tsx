import { FC, useState, useRef, useEffect, useCallback } from 'react'
import { FormProvider, SubmitHandler, useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AlertCircle } from 'react-feather'
import { yupResolver } from '@hookform/resolvers/yup'
import { ISelectOption } from '@standage-jp/digitrad-ui'

import { AddTicketFormValues, schemaAddTicket } from '../AddTicket/schema'

import { useCreateTicket, useCurrentUser } from '@/api'
import { PATH } from '@/router/path'
import { PageBreadcrumb } from '@/views/layout/MainLayout/Breadcrumb'
import { InputField, SelectField, SingleValue } from '@/views/common/components/Fields'
import { ScrollArea, ScrollBar } from '@standage-jp/digitrad-ui/shadcnUI/scroll-area'
import UserAvatar from '@standage-jp/digitrad-ui/Molecules/UserAvatar'
import { Button } from '@standage-jp/digitrad-ui/Control/Buttons/Button'
import InfoBox from '@standage-jp/digitrad-ui/Molecules/InfoBox'
import ChatInput, { ChatInputRef } from '@standage-jp/digitrad-ui/Molecules/ChatInput'
import { Checkbox } from '@standage-jp/digitrad-ui/Control/Checkbox'
import { useGetTIcketOptions } from '@/views/pages/SupportTicket/hooks/useGetTicketOptionsTransform'
import AssigningMember from '@/views/pages/SupportTicket/SupportTicketDetail/components/AssigningMember'
import { EAssignRole, EAssignMode, TAssignRole } from '@/views/pages/SupportTicket/type'
import { TAddTicketRequestContent, TSupportTicketAssignee } from '@/models'
import { useUploadFiles } from '@standage-jp/digitrad-ui/providers/FileServiceProvider'
import { ITempFile } from '@/models/file'
import { TicketMemberType } from '@/utilities/constants/ticket'

const AddTicketPage: FC = () => {
	const { t } = useTranslation()
	const navigate = useNavigate()
	const { projects, ticketTypes, priorities } = useGetTIcketOptions({ checkPermissionFlag: true })
	const [requester, setRequester] = useState<TSupportTicketAssignee | null>(null)
	const [isOpenAssignMemberModal, setIsOpenAssignMemberModal] = useState(false)
	const [assignRole, setAssignRole] = useState<TAssignRole>(EAssignRole.Requester)
	const [isError, setIsError] = useState(false)
	const [allowSubmit, setAllowSubmit] = useState(false)
	const { data: currentUser } = useCurrentUser()
	const { signUrlToUpload } = useUploadFiles()

	const chatInputRef = useRef<ChatInputRef>(null)

	const methods = useForm<AddTicketFormValues>({
		defaultValues: {
			title: '',
			initialMessage: '',
			requester: '',
			projectId: undefined,
			ticketTypeId: undefined,
			priorityId: undefined
		},
		resolver: yupResolver(schemaAddTicket),
		mode: 'onChange'
	})

	const {
		control,
		handleSubmit,
		setValue,
		getValues,
		watch,
		formState: { errors }
	} = methods

	const { mutateAsync, isPending } = useCreateTicket()

	/**
	 * Validate form state and update allowSubmit flag
	 * This function is wrapped in useCallback to maintain stable reference for useEffect
	 */
	const validateForm = useCallback(() => {
		const { title, initialMessage, ticketTypeId } = getValues()
		setAllowSubmit(
			!!(requester && title !== '' && initialMessage !== '' && ticketTypeId && !isError && !Object.keys(errors).length)
		)
	}, [requester, getValues, isError, errors])

	// Watch form fields for changes
	const watchedTitle = watch('title')
	const watchedInitialMessage = watch('initialMessage')
	const watchedTicketTypeId = watch('ticketTypeId')

	// Re-validate whenever any relevant field or error state changes
	useEffect(() => {
		validateForm()
	}, [watchedTitle, watchedInitialMessage, watchedTicketTypeId, requester, errors, isError, validateForm])

	const createTicket = async (values: AddTicketFormValues, tempFilesToAdd: ITempFile[]) => {
		const { requester: requesterUuid, title, initialMessage, projectId, ticketTypeId, priorityId } = values

		const createTicketObject: TAddTicketRequestContent = {
			requester: requesterUuid,
			title,
			initialMessage,
			projectId,
			ticketTypeIds: ticketTypeId ? [ticketTypeId] : undefined,
			priorityId,
			tempFilesToAdd
		}

		return await mutateAsync(createTicketObject)
	}

	const onSubmitHandler: SubmitHandler<AddTicketFormValues> = async values => {
		const { title, initialMessage, ticketTypeId } = getValues()

		if (!requester || !title || !chatInputRef.current || !initialMessage || !ticketTypeId) return

		const { attachments } = chatInputRef.current.getMessage()

		const newFiles = attachments.map(item => item.file) as File[]

		const filesToUpload = newFiles.map(file => {
			return {
				name: file.name,
				size: file.size,
				mime: file.type,
				topic: 'sup/tickets/__unknown__/main_chat',
				category: 1,
				isPublic: true
			}
		})

		const data = await signUrlToUpload({
			files: newFiles,
			filesToUpload
		}).catch(error => {
			console.error('Error uploading files:', error)
		})

		const formatNewAttachments =
			data?.uploadUrls?.map(attachment => {
				return {
					sid: attachment.sid,
					size: Number(attachment.size || 0),
					name: attachment.name,
					mime: attachment.mime || ''
				}
			}) ?? []

		try {
			await createTicket(values, formatNewAttachments)

			handleNavigate(PATH.TICKET)
		} catch (error) {
			console.error(error)
		}
	}

	const onMessageChange = (message: string) => {
		setValue('initialMessage', message)
	}

	const onTicketTypeIdChange = (option: ISelectOption) => {
		setValue('ticketTypeId', Number(option?.value))
	}

	const onEmitMessageError = (errorState: boolean) => {
		setIsError(errorState)
	}

	const handleRequester = () => {
		setAssignRole(EAssignRole.Requester)
		setIsOpenAssignMemberModal(true)
	}

	const handleNavigate = (path: string) => {
		navigate(path)
	}

	const onCloseAssigningMemberModal = () => {
		setIsOpenAssignMemberModal(false)
	}

	const onAssignMembers = (members: TSupportTicketAssignee[] | null) => {
		const member = members ? members[0] : null
		setValue('requester', member?.uuid ?? '', { shouldValidate: true })
		setRequester(member)
	}

	const handleAssignToSelf = (checked: boolean) => {
		if (checked && currentUser) {
			setRequester({
				...currentUser,
				company: currentUser.company ?? null,
				type: TicketMemberType.REQUESTER
			})
			setValue('requester', currentUser.uuid, { shouldValidate: true })
		} else {
			setRequester(null)
			setValue('requester', '', { shouldValidate: true })
		}
	}

	return (
		<>
			<PageBreadcrumb
				breadcrumbs={[
					{
						title: t('ticket.list.title'),
						to: `${PATH.TICKET}`
					},
					{
						title: t('ticket.list.create'),
						to: '#',
						isActive: true
					}
				]}
			/>
			<ScrollArea className='tw-flex tw-h-full tw-items-stretch tw-justify-center tw-bg-[#F6F7F9]'>
				<div className='tw-flex tw-w-full tw-flex-col tw-rounded-md tw-bg-negative-strong tw-p-6 tw-shadow-card'>
					<div className='tw-flex tw-items-center tw-justify-between'>
						<h3 className='tw-text-lg tw-text-primary-strong2'>{t('ticket.add.title')}</h3>
					</div>
					<hr className='tw-my-6 tw-border-t-2 tw-border-dashed tw-border-trans-weak' />
					<div className='tw-flex tw-w-full tw-items-start'>
						<UserAvatar avatar={currentUser?.photo ?? ''} avatarSize={40} />
						<div className='tw-flex tw-w-full tw-min-w-0 tw-flex-col tw-gap-2'>
							<div className='tw-flex tw-items-center tw-gap-2'>
								<Button color='dark' outline size='md' className='tw-h-[38px]' onClick={handleRequester}>
									{requester ? t('ticket.add.btn.change_requester') : t('ticket.add.btn.select_requester')}
								</Button>
								{!requester && (
									<Checkbox
										label={t('ticket.add.assign_to_self')}
										onChange={e => handleAssignToSelf(e.target.checked)}
									/>
								)}
								{requester && (
									<UserAvatar
										className='tw-flex tw-items-center tw-gap-2 tw-rounded tw-bg-[#F6F7F9] tw-px-1 tw-py-2 [&_*]:tw-text-left [&_.companyName]:tw-text-sm [&_.companyName]:tw-text-positive-normal [&_.diplayName]:tw-text-positive-strong'
										avatar={requester?.photo ?? ''}
										avatarSize={24}
										firstName={requester?.firstName}
										lastName={requester?.lastName}
										showCompany
										showName
										companyName={requester?.company?.companyName}
									/>
								)}
							</div>

							<FormProvider {...methods}>
								<form
									className='tw-flex tw-w-full tw-flex-col tw-items-center'
									onSubmit={handleSubmit(onSubmitHandler)}
								>
									<div className='tw-mb-4 tw-w-full tw-border-b tw-border-trans-muted tw-pb-6'>
										<div className='tw-flex tw-flex-col tw-gap-4'>
											<InputField
												className='tw-flex-1'
												label={t('ticket.add.form.title.title')}
												control={control}
												name='title'
												placeholder={t('ticket.add.form.title.placeholder')}
												isRequired
											/>
											<InfoBox
												title={t('ticket.add.warning.title')}
												msg={t('ticket.add.warning.msg')}
												type='warning'
												block={true}
												className='tw-bg-primary-weak1'
												icon={<AlertCircle size={32} color='white' />}
											/>
											<div>
												<label className='tw-text-base tw-text-positive-strong'>
													{t('ticket.add.form.initial_message.title')}
													<span className='tw-text-base tw-text-danger-strong1'>*</span>
												</label>
												<ChatInput
													hiddenSendButton={true}
													placeholder={t('ticket.add.form.initial_message.placeholder')}
													inputContainerClass={'tw-min-h-[160px] tw-max-h-[400px]'}
													inputClass={'tw-min-h-[160px] tw-shadow-[0_0_24px_#ffffff_inset]'}
													ref={chatInputRef}
													maxFiles={10}
													maxUploadSize={20}
													onChange={onMessageChange}
													onEmitError={onEmitMessageError}
												/>
											</div>
										</div>
										<div className='tw-mt-4 tw-grid tw-grid-cols-2 tw-gap-4'>
											<SelectField
												formatOptionLabel={SingleValue}
												options={projects}
												label={t('ticket.add.form.project.title')}
												placeholder={t('ticket.add.form.project.placeholder')}
												control={control}
												name='projectId'
											/>
											<SelectField
												formatOptionLabel={SingleValue}
												options={ticketTypes}
												label={t('ticket.add.form.ticket_type.title')}
												placeholder={t('ticket.add.form.ticket_type.placeholder')}
												control={control}
												name='ticketTypeId'
												isRequired
												onChange={option => onTicketTypeIdChange(option as ISelectOption)}
											/>
											<SelectField
												formatOptionLabel={SingleValue}
												options={priorities}
												label={t('ticket.add.form.priority.title')}
												placeholder={t('ticket.add.form.priority.placeholder')}
												control={control}
												name='priorityId'
											/>
										</div>
									</div>
									<div className='tw-mt-4 tw-flex tw-w-full tw-justify-end tw-gap-4'>
										<Button
											onClick={() => handleNavigate(PATH.TICKET)}
											outline
											className='tw-min-w-[69px] tw-gap-4 tw-text-primary-strong1'
											type='button'
										>
											{t('ticket.common.btn.cancel')}
										</Button>
										<Button
											isLoading={isPending}
											disabled={!allowSubmit}
											className='tw-min-w-[69px] tw-gap-4'
											type='submit'
										>
											{t('ticket.common.btn.create')}
										</Button>
									</div>
								</form>
							</FormProvider>

							{isOpenAssignMemberModal && (
								<AssigningMember
									onClose={onCloseAssigningMemberModal}
									assignMode={requester ? EAssignMode.Change : EAssignMode.Add}
									assignRole={assignRole}
									assignedMembers={requester ? [requester] : []}
									onAssignMembers={onAssignMembers}
								/>
							)}
						</div>
					</div>
				</div>
				<ScrollBar orientation='vertical' />
			</ScrollArea>
		</>
	)
}

export default AddTicketPage
