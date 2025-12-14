import { useTranslation } from 'react-i18next'
import { useEffect, useMemo, useState } from 'react'
import { Check, Info, X } from 'react-feather'
import { useForm } from 'react-hook-form'
import classNames from 'classnames'
import Skeleton from 'react-loading-skeleton'

import CheckboxRoleField from './CheckboxRoleField'
import SettingFormField from '../../../../common/components/SettingFormField'
import SettingFormProvider from '../../../../common/components/SettingFormProvider'

import { useEditRolesCompany, useGetCompanyRoles } from '@/api'
import { TCompanyDetail } from '@/models'
import SettingHeader from '@/views/common/components/SettingHeader'
import Spinner from '@standage-jp/digitrad-ui/Atoms/Spinner'
import { ScrollArea, ScrollBar } from '@standage-jp/digitrad-ui/shadcnUI/scroll-area'
import { groupRolesByServiceShortName, isHideRoleCode } from '@/utilities/helpers/role'
import Tooltip from '@standage-jp/digitrad-ui/Atoms/Tooltip'
import { FormShell } from '@standage-jp/digitrad-ui/Feature/FormShell'
import { useQueryClient } from '@tanstack/react-query'
import FormLockingOverlay from '@/views/common/components/FormLockingOverlay'

interface IRolesProps {
	company: TCompanyDetail
}

export default function Roles({ company }: IRolesProps) {
	const { t } = useTranslation()
	const queryClient = useQueryClient()
	const [isLocking, setIsLocking] = useState<boolean>(false)
	const [isReleaseConfirm, setIsReleaseConfirm] = useState<boolean>(false)
	const [isOpenEdit, setIsOpenEdit] = useState<boolean>(false)
	const { data: companyRoles = [], isLoading } = useGetCompanyRoles()
	const { roles, uuid } = company
	const { mutateAsync, isPending } = useEditRolesCompany(uuid)

	const defaultValues = useMemo(() => {
		return companyRoles.reduce((acc, role) => {
			const checked = roles?.some(({ id }) => id === role.id)
			if (!role.id) return acc
			return { ...acc, [role.id]: checked }
		}, {})
	}, [roles, companyRoles])

	const methods = useForm({ defaultValues })
	const { reset } = methods

	const onSubmitHandler = async (value: { [key: string]: boolean }) => {
		try {
			const valueArr: number[] = []
			Object.keys(value).forEach(function (key) {
				if (value[key] === true) {
					valueArr.push(Number(key))
				}
			})

			await mutateAsync(valueArr)
			setIsOpenEdit(false)
			reset(value) // TODO: Temporary, update later when api is ready
		} catch (error) {
			console.error(error)
		}
	}

	const groupedCompanyRoles = useMemo(() => {
		return groupRolesByServiceShortName(companyRoles)
	}, [companyRoles])

	/**
	 * Groups company roles by service short name, filtering out roles with null service.
	 */
	const groupedCompanyRolesSaved = useMemo(() => {
		if (!roles) return {}
		return groupRolesByServiceShortName(
			roles
				.filter(role => role.service !== null && role.service !== undefined)
				.map(role => ({
					...role,
					service: role.service ? { shortName: role.service.shortName } : undefined
				}))
		)
	}, [roles])

	useEffect(() => {
		reset(defaultValues)
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [JSON.stringify(defaultValues)])
	return (
		<ScrollArea className='tw-flex tw-h-full tw-flex-col tw-gap-4 tw-px-6 tw-py-4'>
			<div className='tw-relative tw-flex tw-flex-col tw-gap-4'>
				<SettingHeader title={t(`role.common.title`)} hint={t(`role.common.hint`)} />
				{isLoading && <Skeleton height={35} containerClassName='tw-w-full' count={7} />}

				<FormShell
					draftTopic={isOpenEdit ? `internal/company/${company.sid}/roles` : undefined}
					form={methods}
					isReleaseConfirm={isReleaseConfirm}
					onChangeReleaseConfirm={releasing => setIsReleaseConfirm(releasing)}
					onSubmit={onSubmitHandler}
					onLockingChange={isLocking => setIsLocking(isLocking)}
					onDeleteDraft={() => {
						queryClient.invalidateQueries({ queryKey: ['searchCompanies'] })
					}}
				>
					<SettingFormProvider isOpenEdit={isOpenEdit} setIsOpenEdit={setIsOpenEdit}>
						<div
							className={classNames('tw-flex tw-w-full tw-flex-col tw-gap-4 tw-px-4 tw-py-3', {
								'tw-hidden': isOpenEdit
							})}
						>
							{groupedCompanyRolesSaved && Object.entries(groupedCompanyRolesSaved).length > 0 ? (
								Object.entries(groupedCompanyRolesSaved).map(([serviceShortName, companyRoles]) => {
									const shortName = serviceShortName === 'auth' ? 'admin' : serviceShortName
									return (
										<fieldset
											className='tw-w-full tw-rounded-md tw-border tw-border-dashed tw-border-trans-muted'
											key={serviceShortName}
										>
											<legend className='tw-ml-4 tw-flex-[0_0_8rem] tw-px-4'>
												<h3 className='tw-flex tw-gap-1 tw-text-h3 tw-text-positive-normal'>
													{t(`role.service.${shortName}.name`)}
												</h3>
											</legend>
											<div className='tw-flex tw-w-full tw-flex-col tw-gap-4 tw-px-12 tw-py-3'>
												{companyRoles?.map(({ id, uuid, type }) => {
													const code = `${serviceShortName}_${type}`
													if (isHideRoleCode(code)) return null
													return (
														<div key={uuid || id} className={classNames('tw-flex')}>
															<p className='tw-text-positive-normal'>
																{t(`role.service.${serviceShortName}.${type}.name`)}
															</p>
														</div>
													)
												})}
											</div>
										</fieldset>
									)
								})
							) : (
								<p className='tw-text-positive-normal'>{t('role.common.no_company_roles_assigned')}</p>
							)}
						</div>
						<SettingFormField isOnlyChildren>
							<div className='tw-flex tw-w-full tw-flex-col tw-gap-4 tw-px-4 tw-py-3'>
								{groupedCompanyRoles &&
									Object.entries(groupedCompanyRoles).map(([serviceShortName, companyRoles]) => {
										const shortName = serviceShortName === 'auth' ? 'admin' : serviceShortName
										return (
											<fieldset
												className='tw-w-full tw-rounded-md tw-border tw-border-dashed tw-border-trans-muted'
												key={serviceShortName}
											>
												<legend className='tw-ml-4 tw-flex-[0_0_8rem] tw-px-4'>
													<Tooltip
														disabled={false}
														classname='tw-max-w-xs tw-rounded-md tw-bg-negative-strong tw-shadow-card tw-text-left'
														arrowClassName='tw-fill-white'
														content={
															<div className='tw-flex tw-gap-2'>
																<div className={classNames('tw-text-positive-normal')}>
																	<Info size={18} className='tw-inline' />
																</div>
																<span className='tw-whitespace-pre-line tw-text-sm tw-text-positive-normal'>
																	{t(`role.service.${shortName}.description`)}
																</span>
															</div>
														}
													>
														<div className='tw-inline-flex tw-items-center tw-gap-1 tw-text-h3 tw-text-positive-normal'>
															{t(`role.service.${shortName}.name`)}
															<Info size={14} className='tw-cursor-pointer' />
														</div>
													</Tooltip>
												</legend>

												<div className='tw-flex tw-w-full tw-flex-col tw-gap-4 tw-px-12 tw-py-3'>
													<div className='tw-flex'>
														<h3 className='tw-flex-[5rem_0_0] tw-text-center tw-text-primary-strong2'>
															{t('role.common.granted')}
														</h3>
														<h3 className='tw-flex-1 tw-text-center tw-text-primary-strong2'>
															{t('role.common.company_role')}
														</h3>
													</div>

													{companyRoles?.map(role => {
														const code = `${serviceShortName}_${role.type}`
														if (isHideRoleCode(code)) return null
														return (
															<CheckboxRoleField
																key={role.id}
																code={code}
																serviceShortName={serviceShortName}
																name={role?.id?.toString() || ''}
																companyRole={role}
																control={methods.control}
															/>
														)
													})}
												</div>
											</fieldset>
										)
									})}
							</div>
						</SettingFormField>
					</SettingFormProvider>
					<div
						className={classNames('tw-flex tw-w-full tw-justify-end tw-gap-4 tw-px-4', { 'tw-hidden': !isOpenEdit })}
					>
						<button disabled={isPending} type='submit'>
							{isPending ? (
								<Spinner color='#f8951d' type='border' size='sm' />
							) : (
								<Check className='tw-cursor-pointer tw-text-positive-weak tw-ease-linear hover:tw-text-success-strong1' />
							)}
						</button>
						<button onClick={() => setIsOpenEdit(false)} type='button'>
							<X className='tw-cursor-pointer tw-text-positive-weak tw-ease-linear hover:tw-text-danger-strong1' />
						</button>
					</div>
				</FormShell>
				{isLocking && <FormLockingOverlay onClickRequestEdit={() => setIsReleaseConfirm(true)} />}
			</div>
			<ScrollBar orientation='vertical' />
		</ScrollArea>
	)
}
