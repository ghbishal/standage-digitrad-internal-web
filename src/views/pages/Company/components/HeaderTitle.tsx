import { FC, useCallback, useEffect, useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { RotateCw } from 'react-feather'
import { useIsFetching, useQueryClient } from '@tanstack/react-query'
import classNames from 'classnames'

const HeaderTitle: FC = () => {
	const { t } = useTranslation()
	const isButtonClick = useRef(false)
	const queryClient = useQueryClient()
	const onRefresh = useCallback(() => {
		isButtonClick.current = true
		queryClient.invalidateQueries({ queryKey: ['companies'] })
	}, [queryClient])

	const isFetchingUsers = !!useIsFetching({ queryKey: ['companies'] })
	const isRefreshing = useMemo(() => {
		return isFetchingUsers && isButtonClick.current
	}, [isFetchingUsers])

	useEffect(() => {
		if (!isFetchingUsers && isButtonClick.current) {
			isButtonClick.current = false
		}
	}, [isFetchingUsers])

	return (
		<div className='tw-flex tw-justify-between'>
			<div className='tw-flex tw-items-center tw-space-x-6'>
				<p className='tw-text-h3 tw-text-[#B95B00]'>{t('companies.common.title')}</p>
				<button
					disabled={isRefreshing}
					onClick={!isRefreshing ? onRefresh : undefined}
					className={classNames('tw-flex tw-items-center tw-space-x-[3px] tw-text-base', {
						'tw-text-positive-weak': !isRefreshing,
						'tw-text-positive-muted': isRefreshing
					})}
				>
					<RotateCw className={classNames({ 'tw-animate-spin': isRefreshing })} size={14} />
					<p>{t('companies.common.refresh')}</p>
				</button>
			</div>
		</div>
	)
}
export default HeaderTitle
