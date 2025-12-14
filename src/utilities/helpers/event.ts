import { TICKET_EVENT_ENUM } from '@/utilities'

export const getEventMainTopicFromEncodedTicketId = (encodedTicketId: string): string => {
	return `sup/${TICKET_EVENT_ENUM.TOPIC_REF_PATH}/${encodedTicketId}/${TICKET_EVENT_ENUM.TOPIC_REF_MAIN_PATH}`
}

export const getEventCompanyTopicFromEncodedTicketId = (encodedTicketId: string, companyUuid: string): string => {
	return `sup/${TICKET_EVENT_ENUM.TOPIC_REF_PATH}/${encodedTicketId}/${TICKET_EVENT_ENUM.TOPIC_REF_COMPANY_PATH}/${companyUuid}`
}
