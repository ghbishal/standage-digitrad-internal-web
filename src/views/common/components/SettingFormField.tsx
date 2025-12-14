import classNames from 'classnames'
import { NavLink } from 'react-router-dom'
import React, { useMemo } from 'react'
import { Info } from 'react-feather'

import { useSettingFormContext } from '../../pages/Company/EditCompany/hooks/useSettingFormContext'

import Tooltip from '@standage-jp/digitrad-ui/Atoms/Tooltip'

interface SettingFormFieldProps extends React.ComponentProps<'div'> {
	isOnlyChildren?: boolean
	label?: string
	value?: string | number | boolean | string[]
	link?: string
	isVertical?: boolean
	isOpenEditDisabled?: boolean
	tooltip?: React.ReactNode
}

const SettingFormField = (props: SettingFormFieldProps) => {
	const context = useSettingFormContext()
	const {
		value,
		label,
		link,
		children,
		isOnlyChildren = false,
		className,
		isVertical = false,
		isOpenEditDisabled,
		tooltip
	} = props

	const isOpenEdit = useMemo(
		() => !!context?.isOpenEdit && !isOpenEditDisabled,
		[context?.isOpenEdit, isOpenEditDisabled]
	)

	if (isOnlyChildren && children) {
		if (isOpenEdit) return <>{children}</>
		return <></>
	}

	const renderContent = () => (
		<>
			{Array.isArray(value) ? (
				value.map((val, i) => (
					<p
						className={classNames(
							'tw-whitespace-normal tw-break-words tw-text-[0.9375rem]/[1.45]',
							link ? 'tw-text-primary-strong2' : '',
							{
								'tw-hidden': (isOpenEdit || !val) && children
							}
						)}
						key={i}
					>
						{val}
					</p>
				))
			) : (
				<p
					className={classNames(
						'tw-text-[0.9375rem]/[1.45]',
						{ 'tw-hidden': isOpenEdit && children },
						'tw-whitespace-normal tw-break-words'
					)}
				>
					{value}
				</p>
			)}
			{isOpenEdit && children}
		</>
	)

	return (
		<div
			className={classNames(
				className,
				'tw-flex tw-items-start',
				isVertical ? 'tw-flex-col' : 'tw-flex-row tw-gap-4 tw-px-4 tw-py-3'
			)}
		>
			<h4 className={classNames('tw-text-base tw-text-positive-strong', isVertical ? 'tw-mb-1' : 'tw-flex-[0_0_8rem]')}>
				{label}
			</h4>
			{isOpenEditDisabled && tooltip ? (
				<Tooltip
					side='top'
					align='start'
					classname='tw-max-w-xs tw-rounded-md tw-bg-negative-strong tw-shadow-card tw-text-left tw-text-positive-normal'
					arrowClassName='tw-fill-white'
					content={tooltip}
				>
					<div className='tw-flex tw-items-center tw-gap-1'>
						{link ? <NavLink to={link}>{renderContent()}</NavLink> : <div>{renderContent()}</div>}
						<Info size={14} className='tw-cursor-pointer tw-text-info-strong2' />
					</div>
				</Tooltip>
			) : (
				<>
					{link ? <NavLink to={link}>{renderContent()}</NavLink> : <div className='tw-w-full'>{renderContent()}</div>}
				</>
			)}
		</div>
	)
}
export default SettingFormField
