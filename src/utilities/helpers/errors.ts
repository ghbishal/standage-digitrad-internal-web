import i18n from '@/i18n'
import { ERROR_STATUS_CODES } from '@/utilities/constants/statusCodes'
import { toast } from '@standage-jp/digitrad-ui/Molecules/Notification'

export const errorNotify = (statusCode: number) => {
	const exists = Object.values(ERROR_STATUS_CODES).includes(statusCode)
	if (exists) {
		toast.error({
			title: i18n.t(`errors.status.${statusCode}.title`),
			content: i18n.t(`errors.status.${statusCode}.content`)
		})
	}
}

export const errorNetworkNotify = () => {
	toast.error({
		title: 'Unable to connect to server',
		content: 'Please check your internet connection and try again.'
	})
}
