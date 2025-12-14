import {
	DEFAULT_EMPTY_STRING,
	LANGUAGE_ID,
	TICKET_USER_MENTION_INTERNAL_FIELDS,
	PRIORITY_PROJECT_TICKET_COLORS
} from '@/utilities/constants'
import { UserMentionItem } from '@standage-jp/digitrad-ui/Form/Atoms/TextEditor'

import { TGetMeResponseContent, TGetSupportTicketResponseContent, TSupportTicketAssignee, TUserList } from '@/models'

const { REACT_APP_STANDAGE_COMPANY_UUID } = import.meta.env

export const getUserMentions = (
	ticket: TGetSupportTicketResponseContent | null,
	searchUsers?: TUserList
): UserMentionItem[] => {
	const users: UserMentionItem[] = []

	if (ticket) {
		for (const fieldName of TICKET_USER_MENTION_INTERNAL_FIELDS) {
			const data = ticket[fieldName as keyof typeof ticket]

			let usersJoinned: TSupportTicketAssignee[] = []
			if (data) {
				if (Array.isArray(data)) {
					usersJoinned = data as unknown as TSupportTicketAssignee[]
				} else {
					usersJoinned.push(data as TSupportTicketAssignee)
				}
			}

			if (usersJoinned.length) {
				for (const userJoinned of usersJoinned) {
					if (userJoinned && users.filter(item => item.uuid === userJoinned.uuid).length) {
						continue
					}

					if (userJoinned.company?.uuid !== REACT_APP_STANDAGE_COMPANY_UUID) {
						continue
					}

					users.push({
						id: userJoinned.uuid,
						type: 'user' as const,
						photo: userJoinned.photo,
						label: `${userJoinned.lastName} ${userJoinned.firstName}`,
						nativeName: `${userJoinned.lastNameNative} ${userJoinned.firstNameNative}`,
						lastReadMsgTs: null
					})
				}
			}
		}
	}
	if (searchUsers?.length) {
		for (const user of searchUsers) {
			if (users.filter(item => item.uuid === user.uuid).length) {
				continue
			}

			users.push({
				id: user.uuid,
				type: 'user',
				photo: user.photo ?? null,
				label: `${user.lastName} ${user.firstName}`,
				nativeName: `${user.lastNameNative} ${user.firstNameNative}`,
				lastReadMsgTs: null
			})
		}
	}
	return users
}

// Returns a language ID based on the given language string
export const getLangId = (language: string): number => {
	return LANGUAGE_ID[language.toUpperCase() as keyof typeof LANGUAGE_ID] || 1
}

/**
 * Returns the content (name) from a given array of objects based on the specified ID.
 *
 * @param dataArray - An array of objects where each object contains an `id` and a `content` property.
 * @param id - The ID used to find the corresponding object. Can be a number, undefined, or null.
 * @returns - The `content` (name) of the object if a matching ID is found. If not, returns 'N/A'.
 *
 * @example
 * const data = [{ id: 1, content: 'Forwarding' }, { id: 2, content: 'Payment' }];
 * const name = getNameById(data, 1); // Returns 'Forwarding'
 * const invalidName = getNameById(data, 3)
 */
export const getNameById = (
	dataArray: Array<{ id: number; content: string }>, // Array of objects containing `id` and `content` properties
	id: number | undefined | null
): string => {
	return dataArray.find(item => item.id === id)?.content ?? DEFAULT_EMPTY_STRING
}

export const getColorClass = (
	type: keyof typeof PRIORITY_PROJECT_TICKET_COLORS,
	value?: number | undefined | null
): string => {
	const colorMap = PRIORITY_PROJECT_TICKET_COLORS[type]
	return colorMap[value as keyof typeof colorMap] || colorMap.default
}

export const canPostMessage = (
	ticket: TGetSupportTicketResponseContent,
	currentUser: TGetMeResponseContent
): boolean => {
	if (!ticket || !currentUser) return false

	const isSameCompany = ticket.ticketMembers?.requester?.company?.uuid === currentUser.company?.uuid
	const isAssignee = ticket.ticketMembers?.assignee?.uuid === currentUser.uuid

	return isSameCompany || isAssignee
}
