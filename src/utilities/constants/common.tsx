import { PATH } from '@/router/path'
import Forwarding from '@standage-jp/digitrad-ui/Atoms/Icons/Forwarding'
import Ticket from '@standage-jp/digitrad-ui/Atoms/Icons/Ticket'
import User from '@standage-jp/digitrad-ui/Atoms/Icons/User'
import { CircleAlert, Construction, Megaphone } from 'lucide-react'
import { File, FileText, Folder, Home } from 'react-feather'

export type SubState = {
	status: keyof typeof NAME_STATUS_SUB_SIDEBAR
	icon: JSX.Element
	to: string
}

export const LANGUAGES_TYPE = {
	en: 'EN - English',
	ja: 'JA - 日本語'
}

export const LANGUAGE_ID = {
	JA: 1,
	EN: 2
}

export const JP_COUNTRY_ISO = 'JP'

export const NAME_STATUS_SIDEBAR = {
	DASHBOARD: 'layout.main.sidebar.dashboard',
	COMPANIES: 'layout.main.sidebar.companies',
	USER: 'layout.main.sidebar.users',
	TICKET: 'layout.main.sidebar.ticket',
	ARTICLE: 'layout.main.sidebar.article',
	SYSTEM_NOTICES: 'layout.main.sidebar.system_notices'
}
export const NAME_STATUS_SUB_SIDEBAR = {
	TICKET_LIST: 'layout.main.sidebar.sub_menu.ticket_list',
	NEW_TICKET: 'layout.main.sidebar.sub_menu.ticket_new',
	ARTICLE_LIST: 'layout.main.sidebar.sub_menu.article_list',
	NEW_ATICLE: 'layout.main.sidebar.sub_menu.article_new',
	MAINTENANCE: 'layout.main.sidebar.sub_menu.maintenance',
	OTHER_NOTICES: 'layout.main.sidebar.sub_menu.other_notices'
}

export enum INSURANCE_TYPE_ENUM {
	TOKYO_KAIJOU = 'TOKYO_KAIJOU'
}

export const DEFAULT_TEL_AREA_CODE = {
	country: 'jp',
	code: '81'
}

export const BANK_ACCOUNT_STATUS = [
	{ label: 'Active', value: true },
	{ label: 'Inactive', value: false }
]

export const DEFAULT_EMPTY_STRING: string = '––'

export const STANDAGE_COMPANY_NAME_REGEX = /.*(standage|スタンデージ).*/i

export const REGEX = {
	PHONE: /[0-9]{8,11}/,
	EMAIL:
		/^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
	LATIN_EXTRA: /^[\u0041-\u1EF9 .]+$/,
	QUALIFIED_INVOICE_NUM_JP: /^T.{13}$/,
	COMPANY_SHORT_NAME: /^$|^[a-z\-_]+$/,
	ALPHANUMERIC: /^[a-zA-Z0-9]+$/,
	ENCODED_TICKET: /^[A-Za-z0-9]{8}$/,
	ALPHANUMERIC_WITH_SPACES: /^(?!\s*$)[a-zA-Z0-9\s]*$/
}

export const BANK_REGEX = {
	BANK_CODE_LOCAL: /^[A-Z0-9]{1,20}$/,
	BANK_SWIFT_CODE: /^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}?$/,
	BRANCH_CODE_LOCAL: /^[A-Z0-9]{1,20}$/,
	BRANCH_SWIFT_CODE: /^([A-Z0-9]{3})?$/,
	IBAN: /^[A-Z]{2}[0-9]{2}[A-Z0-9]{1,30}$/,
	ACCOUNT_NUMBER: /^[0-9]{1,20}$/
}

export const MAXIMUM_CHAT_CHARACTER = 2000
export const MAXIMUM_ATTACH_ITEM = 10
export const MAXIMUM_TOTAL_FILE_SIZE = 20971520

export enum Language {
	JA = 1,
	EN = 2
}

export enum TICKET_EVENT_ENUM {
	TOPIC_REF_PATH = 'tickets',
	TOPIC_REF_MAIN_PATH = 'main_chat',
	TOPIC_REF_COMPANY_PATH = 'company_chats'
}

export const TICKET_USER_MENTION_INTERNAL_FIELDS: string[] = [
	'requester',
	'triageAgent',
	'assignee',
	'bizSupport',
	'techSupport'
]

export type SidebarMenuItem = {
	label: string
	icon: JSX.Element
	to?: string
	children?: SidebarMenuItem[]
}

export const appLayoutSideBar: (SidebarMenuItem | null)[] = [
	{
		label: NAME_STATUS_SIDEBAR.DASHBOARD,
		icon: <Home size={20} />,
		to: PATH.DASHBOARD
	},
	null,
	{
		label: NAME_STATUS_SIDEBAR.COMPANIES,
		icon: <Forwarding size={20} />,
		to: PATH.COMPANY
	},
	{
		label: NAME_STATUS_SIDEBAR.USER,
		icon: <User size={20} />,
		to: PATH.USER
	},
	null,
	{
		label: NAME_STATUS_SIDEBAR.TICKET,
		icon: <Folder size={20} />,
		children: [
			{
				label: NAME_STATUS_SUB_SIDEBAR.TICKET_LIST,
				icon: <Ticket size={20} />,
				to: PATH.TICKET
			},
			{
				label: NAME_STATUS_SUB_SIDEBAR.NEW_TICKET,
				icon: <Ticket size={20} />,
				to: PATH.ADD_TICKET
			}
		]
	},
	{
		label: NAME_STATUS_SIDEBAR.ARTICLE,
		icon: <Folder size={20} />,
		children: [
			{
				label: NAME_STATUS_SUB_SIDEBAR.ARTICLE_LIST,
				icon: <FileText size={20} />,
				to: PATH.ARTICLE
			},
			{
				label: NAME_STATUS_SUB_SIDEBAR.NEW_ATICLE,
				icon: <File size={20} />,
				to: PATH.ADD_ARTICLE
			}
		]
	},
	null,
	{
		label: NAME_STATUS_SIDEBAR.SYSTEM_NOTICES,
		icon: <Megaphone size={20} />,
		children: [
			{
				label: NAME_STATUS_SUB_SIDEBAR.MAINTENANCE,
				icon: <Construction size={20} />,
				to: PATH.MAINTENANCE
			},
			{
				label: NAME_STATUS_SUB_SIDEBAR.OTHER_NOTICES,
				icon: <CircleAlert size={20} />,
				to: PATH.OTHER_NOTICES
			}
		]
	}
]

export const getSidebarPathsMap = () => {
	const result: Record<string, string> = {}

	const processMenuItem = (item: SidebarMenuItem | null) => {
		if (!item) return

		if (item.to) {
			result[item.label] = item.to
		}

		if (item.children && item.children.length) {
			item.children.forEach(processMenuItem)
		}
	}

	appLayoutSideBar.forEach(processMenuItem)
	return result
}

export enum STATUS_TYPE_ENUM {
	NEW = 1,
	FINAL_CONFIRMATION = 5,
	CLOSED_RESOLVED = 6,
	CLOSED_NOT_NEEDED = 8,
	IN_PROGRESS = 11,
	CLOSED_SPLIT = 12
}

export const TRANSITIONS_STATUS_MAP = {
	[STATUS_TYPE_ENUM.NEW]: [
		STATUS_TYPE_ENUM.IN_PROGRESS,
		STATUS_TYPE_ENUM.CLOSED_NOT_NEEDED,
		STATUS_TYPE_ENUM.CLOSED_SPLIT
	], // NEW → IN_PROGRESS, CLOSED
	[STATUS_TYPE_ENUM.IN_PROGRESS]: [STATUS_TYPE_ENUM.FINAL_CONFIRMATION], // IN_PROGRESS → FINAL_CONFIRMATION
	[STATUS_TYPE_ENUM.FINAL_CONFIRMATION]: [STATUS_TYPE_ENUM.CLOSED_RESOLVED], // FINAL_CONFIRMATION → CLOSED
	[STATUS_TYPE_ENUM.CLOSED_RESOLVED]: [STATUS_TYPE_ENUM.IN_PROGRESS], // CLOSED → IN_PROGRESS (reopen)
	[STATUS_TYPE_ENUM.CLOSED_NOT_NEEDED]: [STATUS_TYPE_ENUM.IN_PROGRESS],
	[STATUS_TYPE_ENUM.CLOSED_SPLIT]: [STATUS_TYPE_ENUM.IN_PROGRESS]
}

export type TEventStatusChangeExtraData = {
	$by: {
		name: string
		_pk: string
	}
	'~statusId': [number | null, number]
}
