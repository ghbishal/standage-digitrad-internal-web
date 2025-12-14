import i18n from '@/i18n'
import { InferType, number, object, string } from 'yup'

export const schemaEditTicketTitle = object({
	title: string()
		.required(i18n.t('ticket.add.form.title.validation.required'))
		.max(255, i18n.t('ticket.add.form.title.validation.max_length'))
})
export type EditTicketTitleFormValues = InferType<typeof schemaEditTicketTitle>

export const schemaEditTicketMembersMemo = object({
	memo: string().max(20000, i18n.t('ticket.add.form.memo.validation.max_length'))
})
export type EditTicketMembersMemoFormValues = InferType<typeof schemaEditTicketMembersMemo>

export type EditStatusFormValues = InferType<typeof schemaEditTicketStatus>
export const schemaEditTicketStatus = object({
	status: number().required()
})

export type SchemaTicketFollowUpDateFormValues = InferType<typeof schemaTicketFollowUpDate>
export const schemaTicketFollowUpDate = object({
	followUpDate: string().nullable()
})

export const schemaEditTicketDetail = object({
	title: string()
		.required(i18n.t('ticket.add.form.title.validation.required'))
		.max(255, i18n.t('ticket.add.form.title.validation.max_length')),
	status: number().required(),
	project: number().optional(),
	ticketType: number().optional(),
	priority: number().optional()
})

export type EditTicketDetailFormValues = InferType<typeof schemaEditTicketDetail>
