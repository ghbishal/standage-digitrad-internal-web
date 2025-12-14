import { TooltipProvider, BaseTooltip, TooltipContent, TooltipTrigger } from '@standage-jp/digitrad-ui/shadcnUI/tooltip'
import { Checkbox } from '@standage-jp/digitrad-ui/Control/Checkbox'
import classNames from 'classnames'
import { useMemo, useState } from 'react'
import { AlertOctagon, AlertTriangle, CheckCircle } from 'react-feather'
import { Control, Controller, FieldValues } from 'react-hook-form'
import { TGetCompanyRolesResponseContent, TGetUserRolesResponseContent } from '@/models'
import { useTranslation } from 'react-i18next'
import Tooltip from '@standage-jp/digitrad-ui/Atoms/Tooltip'
import { getColorClassByRoleCode } from '@/utilities/helpers/role'
import { ROLE_CODE_APPROVE_STATUS_MAP } from '@/utilities/constants/role'

interface ICheckboxRoleFieldProps {
	control: Control<FieldValues, object>
	code: string
	name: string
	userRole?: TGetUserRolesResponseContent[0]
	companyRole?: TGetCompanyRolesResponseContent[0]
	isDisabled?: boolean
	serviceShortName?: string
}

const CheckboxRoleField = (props: ICheckboxRoleFieldProps) => {
	const { t } = useTranslation()
	const { code, control, name, serviceShortName, companyRole, userRole, isDisabled = false } = props
	const [open, setOpen] = useState<boolean>(false)
	const handleOpen = (value: boolean) => {
		if (!isDisabled) return setOpen(false)
		setOpen(value)
	}

	const getRoleApproveIconByRoleCode = (roleCode: string, size: number = 18): JSX.Element | null => {
		const approveStatus = ROLE_CODE_APPROVE_STATUS_MAP[roleCode] || null

		switch (approveStatus) {
			case 'dept_head':
				return <AlertOctagon size={size} className='tw-inline' />
			case 'be_careful':
				return <AlertTriangle size={size} className='tw-text-warning-strong tw-inline' />
			case 'no_approval':
				return <CheckCircle size={size} className='tw-inline' />
			default:
				return <CheckCircle size={size} className='tw-inline' />
		}
	}

	const colorClass = useMemo(() => getColorClassByRoleCode(code), [code])
	return (
		<Controller
			control={control}
			name={name}
			render={({ field: { onChange, value } }) => (
				<TooltipProvider delayDuration={100}>
					<BaseTooltip open={open} onOpenChange={handleOpen}>
						<TooltipContent
							className='tw-flex tw-justify-center tw-border-none tw-bg-warning-weak1'
							hideWhenDetached={true}
						>
							<AlertTriangle size={12} className='tw-inline' />
							<p>{t('role.common.role_cannot_be_granted')}</p>
						</TooltipContent>
						<TooltipTrigger type='button' disabled={isDisabled}>
							<label className={classNames('tw-flex', { 'tw-cursor-pointer': !isDisabled })}>
								<div className='tw-flex tw-flex-[5rem_0_0] tw-items-center tw-justify-center'>
									<Checkbox disabled={isDisabled} onChange={onChange} checked={value} />
								</div>
								{!!companyRole && (
									<Tooltip
										disabled={isDisabled}
										classname='tw-max-w-xs tw-rounded-md tw-bg-negative-strong tw-shadow-card tw-text-left'
										arrowClassName='tw-fill-white'
										content={
											<div className='tw-flex tw-gap-2'>
												<div
													className={classNames(' tw-justify-center', {
														[colorClass]: !userRole
													})}
												>
													{!userRole && getRoleApproveIconByRoleCode(code)}
												</div>
												<span className={classNames('tw-whitespace-pre-line tw-text-sm tw-text-positive-normal')}>
													{t(`role.service.${serviceShortName}.${companyRole?.type}.description`)}
												</span>
											</div>
										}
									>
										<span
											className={classNames('tw-flex-1 tw-items-center tw-gap-1 tw-text-center', {
												'tw-text-positive-normal': userRole,
												[colorClass]: !userRole,
												'!tw-text-positive-disabled': isDisabled
											})}
										>
											<span className='tw-inline-flex tw-items-center tw-gap-0.5'>
												<span
													className={classNames({
														'tw-text-positive-normal': userRole,
														[colorClass]: !userRole,
														'!tw-text-positive-disabled': isDisabled
													})}
												>
													{t(`role.service.${serviceShortName}.${companyRole?.type}.name`)}
												</span>
												{!userRole && getRoleApproveIconByRoleCode(code, 14)}
											</span>
										</span>
									</Tooltip>
								)}

								{!!userRole && (
									<p
										className={classNames('tw-flex-1 tw-text-center tw-text-positive-normal', {
											'!tw-text-positive-disabled': isDisabled
										})}
									>
										<Tooltip
											disabled={isDisabled}
											classname='tw-max-w-xs tw-rounded-md tw-bg-negative-strong tw-shadow-card tw-text-left'
											arrowClassName='tw-fill-white'
											content={
												<div className='tw-flex tw-gap-2'>
													<div className={classNames(' tw-justify-center', colorClass)}>
														{getRoleApproveIconByRoleCode(code)}
													</div>
													<span className={classNames('tw-whitespace-pre-line tw-text-sm tw-text-positive-normal')}>
														{t(`role.service.${serviceShortName}.${companyRole?.type}.${userRole.type}.description`)}
													</span>
												</div>
											}
										>
											<span
												className={classNames('tw-flex-1 tw-items-center tw-gap-1', colorClass, {
													'!tw-text-positive-disabled': isDisabled
												})}
											>
												<span className='tw-inline-flex tw-items-center tw-gap-0.5'>
													<span>
														{t(`role.service.${serviceShortName}.${companyRole?.type}.${userRole.type}.name`)}
													</span>
													{getRoleApproveIconByRoleCode(code, 14)}
												</span>
											</span>
										</Tooltip>
									</p>
								)}
							</label>
						</TooltipTrigger>
					</BaseTooltip>
				</TooltipProvider>
			)}
		/>
	)
}

export default CheckboxRoleField
