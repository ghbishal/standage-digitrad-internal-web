import i18n from '@/i18n'
import dayjs, { ConfigTypeMap } from 'dayjs'
import { STATUS_TYPE_ENUM, TEventStatusChangeExtraData, TRANSITIONS_STATUS_MAP } from '../constants/common'
import { STATUS_DISPLAY } from '@standage-jp/digitrad-ui/Atoms/StatusTransition/constants'

class helper {
	/**
	 * Get expires time from AccessToken
	 * @param {string} accessToken
	 * @returns {TokenPayload}
	 */
	public getAccessTokenExpires = (accessToken: string): number => {
		try {
			type TokenPayload = {
				exp: number
				iat: number
			}

			const tokenPayloadHash = accessToken.split('.')[1]
			const tokenPayload = JSON.parse(atob(tokenPayloadHash)) as TokenPayload
			return tokenPayload.exp * 1000
		} catch (error) {
			return 0
		}
	}
	/**
	 * Get expires time from AccessToken
	 * @param {number} ms
	 * @returns {promise}
	 */
	public sleep(ms: number): Promise<unknown> {
		return new Promise(resolve => setTimeout(resolve, ms))
	}
	/**
	 * Get unique service
	 * @author QuangPM
	 *
	 * @param {TService[]} services
	 * @param {Function} key
	 * @returns {TService[]}
	 */
	public uniqByKeepLast = <T>(services: T[], key: (service: T) => number): T[] => {
		return [...new Map(services.map((service: T) => [key(service), service])).values()]
	}

	public calculateTextWidth = (text: string, textStyle = '11px Lato') => {
		const canvas = document.createElement('canvas')
		const context = canvas.getContext('2d')
		if (context) {
			context.font = textStyle
		}
		const width = context?.measureText(text).width ?? 0
		return width
	}

	/**
	 * Format date to template
	 * @author lam-standage
	 *
	 * @param {ConfigTypeMap['default']} date
	 * @param {string} template
	 * @returns {string}
	 */
	public formatDate = (date: ConfigTypeMap['default'], template = 'YYYY/MM/DD') => {
		if (!date || !dayjs(date).isValid()) return ''
		return dayjs(date).format(template)
	}
}

export const checkIsDisabled = (disabledAt: string): boolean => {
	if (disabledAt) {
		const time = dayjs(disabledAt)
		const now = dayjs()
		if (now.isAfter(time)) {
			return true
		}
	}
	return false
}

export const calculateOverdueAndGetText = (followUpDate: string): string => {
	const now = dayjs()
	const target = dayjs(followUpDate)

	if (!target.isValid()) return ''

	const pluralize = (unit: string, value: number) => (value <= 1 ? unit.replace(/s$/, '') : unit)

	const diffMinutes = now.diff(target, 'minute')
	if (diffMinutes >= 1440) {
		const diffDays = Math.ceil(diffMinutes / 1440)
		const unit = pluralize(i18n.t('ticket.ticket_detail.tab_left.overdue.days'), diffDays)
		return i18n.t('ticket.ticket_detail.tab_left.overdue.overdue_by', { time: diffDays, unit })
	} else if (diffMinutes < 60) {
		const unit = pluralize(i18n.t('ticket.ticket_detail.tab_left.overdue.minutes'), diffMinutes)
		return i18n.t('ticket.ticket_detail.tab_left.overdue.overdue_by', { time: diffMinutes, unit })
	} else {
		const diffHours = Math.ceil(diffMinutes / 60)
		const unit = pluralize(i18n.t('ticket.ticket_detail.tab_left.overdue.hours'), diffHours)
		return i18n.t('ticket.ticket_detail.tab_left.overdue.overdue_by', { time: diffHours, unit })
	}
}

export const shouldShowOverdue = (followUpDate: string | null): boolean => {
	if (!followUpDate) return false

	const target = dayjs(followUpDate)
	if (!target.isValid()) return false

	const now = dayjs()
	const isFriday = target.day() === 5
	const overdueThresholdHours = isFriday ? 72 : 24
	const overdueThreshold = target.add(overdueThresholdHours, 'hour')

	return now.isAfter(overdueThreshold)
}

export const commonHelper = new helper()

export const parseStatusTransition = (extra: TEventStatusChangeExtraData) => {
	const {
		'~statusId': [old, next]
	} = extra

	const getStatusDisplay = (id: number | null) => {
		if (id === null) return null
		return STATUS_DISPLAY[id as STATUS_TYPE_ENUM] ?? null
	}

	return {
		currentStatus: getStatusDisplay(old),
		nextStatus: getStatusDisplay(next)
	}
}

export function buildStatusOptions<T>(
	ticketStatusId: number | undefined,
	statusList: T[],
	getId: (item: T) => number,
	getLabel: (item: T) => string
) {
	if (ticketStatusId === undefined || statusList.length === 0) return []

	const map = new Map<number, T>(statusList.map(item => [getId(item), item]))

	const result = [
		map.get(ticketStatusId),
		...TRANSITIONS_STATUS_MAP[ticketStatusId as STATUS_TYPE_ENUM].map(id => map.get(id))
	].filter(Boolean) as T[]

	return result.map(item => ({
		value: getId(item),
		label: getLabel(item)
	}))
}
