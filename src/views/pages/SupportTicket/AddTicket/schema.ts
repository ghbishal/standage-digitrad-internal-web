import i18n from '@/i18n'
import { InferType, number, object, string } from 'yup'

export const schemaAddTicket = object({
	requester: string()
		.required(i18n.t('ticket.add.form.requester.validation.required'))
		.test('valid-uuid', i18n.t('ticket.add.form.requester.validation.invalid'), value => {
			return typeof value === 'string' && value.length === 36
		}),
	title: string()
		.required(i18n.t('ticket.add.form.title.validation.required'))
		.max(255, i18n.t('ticket.add.form.title.validation.max_length')),
	initialMessage: string().required(),
	projectId: number().optional(),
	ticketTypeId: number().required(),
	priorityId: number().optional()
})
export type AddTicketFormValues = InferType<typeof schemaAddTicket>
