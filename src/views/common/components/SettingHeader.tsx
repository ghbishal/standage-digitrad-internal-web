// translate import

import { ReactNode } from 'react'
import classNames from 'classnames'

type settingHeaderProps = {
	title: string | ReactNode
	hint?: string | ReactNode
}

function SettingHeader(props: settingHeaderProps & JSX.IntrinsicElements['div']) {
	const { title, hint = '', ...otherProps } = props

	const hasHint = Boolean(hint)

	return (
		<div {...otherProps}>
			<h3
				className={classNames('tw-whitespace-nowrap tw-text-h3 tw-text-primary-strong2', {
					'tw-px-6 tw-py-4': !hasHint
				})}
			>
				{title}
			</h3>
			<span className={`-tw-mt tw-text-md tw-text-positive-weak ${hasHint === false ? 'tw-hidden' : ''}`}>{hint}</span>
		</div>
	)
}

export default SettingHeader
