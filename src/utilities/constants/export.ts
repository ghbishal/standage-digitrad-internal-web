import { external } from '@standage-jp/digitrad-event-api-sdk'

export type ExportEventResponse = {
	events: external.components['schemas']['EventResDto'][]
}

export const EVENT_DOWNLOAD_TYPE_IDS = {
	EXPORT_STARTED: 36,
	EXPORT_COMPLETED: 37
}

export const ADMIN_BACKEND_BOT = 8

export const getExportDefaultQuery = Object.freeze({
	order: 'desc',
	limit: 1,
	eventTypeIds: [EVENT_DOWNLOAD_TYPE_IDS.EXPORT_STARTED, EVENT_DOWNLOAD_TYPE_IDS.EXPORT_COMPLETED],
	includeUnseenParticipants: false,
	includeUpdatedParticipants: false,
	includeReaders: false,
	includeFiles: false,
	includeRefEvents: false,
	includeTopic: false,
	includeChannel: false,
	unreadOnly: false,
	countOnly: false
})

export const startExportDefaultPayload = Object.freeze({
	version: 1,
	eventTypeId: EVENT_DOWNLOAD_TYPE_IDS.EXPORT_STARTED,
	message: '',
	mentions: {
		participants: {
			all: false,
			bots: [ADMIN_BACKEND_BOT]
		}
	},
	setPosterLastReadMsgTs: true
})

export enum EXPORT_TOPIC {
	USERS = 'auth/users/_downloads',
	COMPANIES = 'auth/companies/_downloads'
}

export const EXPORT_FEATURES_COLUMNS = {
	[EXPORT_TOPIC.USERS]: [
		'sid',
		'uuid',
		'firstName',
		'lastName',
		'firstNameNative',
		'lastNameNative',
		'firstNameFurigana',
		'lastNameFurigana',
		'email',
		'tel',
		'telAreaCode',
		'photo',
		'timezone',
		'department',
		'position',
		'lastLoggedInAt',
		'companyJoinedAt',
		'disabledAt',
		'companyName',
		'countryCode',
		'languageCode',
		'updatedAt'
	],
	[EXPORT_TOPIC.COMPANIES]: [
		'sid',
		'uuid',
		'companyName',
		'companyNameNative',
		'companyNameFurigana',
		'shortName',
		'tel',
		'telAreaCode',
		'url',
		'capitalization',
		'postalCode',
		'countryCode',
		'state',
		'city',
		'address1',
		'address2',
		'corporateNum',
		'qualifiedInvoiceNumJp',
		'logo',
		'size',
		'industry',
		'disabledAt',
		'updatedAt'
	]
}

export const DAFAULT_USER_EXPORT_COLUMNS_MAP: Record<string, boolean> = EXPORT_FEATURES_COLUMNS[
	EXPORT_TOPIC.USERS
].reduce<Record<string, boolean>>((pre, col) => ({ ...pre, [col]: true }), {})

export const DEFAULT_COMPANY_EXPORT_COLUMNS_MAP: Record<string, boolean> = EXPORT_FEATURES_COLUMNS[
	EXPORT_TOPIC.COMPANIES
].reduce<Record<string, boolean>>((pre, col) => ({ ...pre, [col]: true }), {})
