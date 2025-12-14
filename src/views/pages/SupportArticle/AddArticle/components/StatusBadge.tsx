import classNames from 'classnames'
import { useTranslation } from 'react-i18next'

const BADGE_BACKGROUND_COLORS = {
	1: 'tw-bg-secondary-strong2',
	0: 'tw-bg-success-strong2'
}

const StatusBadge = ({ isDraft = false }) => {
	const { t } = useTranslation()
	return (
		<div
			className={classNames(
				BADGE_BACKGROUND_COLORS[isDraft ? 1 : 0],
				'tw-inline tw-rounded-[3px] tw-px-2 tw-py-1 tw-text-sm tw-font-bold tw-text-negative-strong'
			)}
		>
			{isDraft ? t('common.draft') : t('common.released')}
		</div>
	)
}

export default StatusBadge
