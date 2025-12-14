import { useCurrentUser, useEditRolesUser, useGetUserRoles } from '@/api'
import CheckboxRoleField from '@/views/pages/Company/EditCompany/components/CheckboxRoleField'
import SettingFormField from '@/views/common/components/SettingFormField'
import SettingFormProvider from '@/views/common/components/SettingFormProvider'
import SettingHeader from '@/views/common/components/SettingHeader'
import { ScrollArea, ScrollBar } from '@standage-jp/digitrad-ui/shadcnUI/scroll-area'
import Spinner from '@standage-jp/digitrad-ui/Atoms/Spinner'
import classNames from 'classnames'
import { Fragment, useEffect, useMemo, useState } from 'react'
import { Check, Info, X } from 'react-feather'
import { useForm } from 'react-hook-form'
import Skeleton from 'react-loading-skeleton'
import { TGetUserRolesResponseContent, TUserDetail } from '@/models'
import { groupUserRolesByServiceShortName, isHideRoleCode } from '@/utilities/helpers/role'
import { useTranslation } from 'react-i18next'
import Tooltip from '@standage-jp/digitrad-ui/Atoms/Tooltip'
import { useQueryClient } from '@tanstack/react-query'
import { FormShell } from '@standage-jp/digitrad-ui/Feature/FormShell'
import FormLockingOverlay from '@/views/common/components/FormLockingOverlay'

interface IRolesProps {
	user: TUserDetail
}

export default function Roles({ user }: Readonly<IRolesProps>) {
	const { t } = useTranslation()
	const queryClient = useQueryClient()
	const [isLocking, setIsLocking] = useState<boolean>(false)
	const [isReleaseConfirm, setIsReleaseConfirm] = useState<boolean>(false)
	const [isOpenEdit, setIsOpenEdit] = useState<boolean>(false)
	const [isError, setIsError] = useState<boolean>(false)
	const { data: userRoles = [], isLoading } = useGetUserRoles()
	const { roles = [], uuid, company } = user
	const { mutateAsync } = useEditRolesUser(uuid)
	const { refetch: refetchCurrentUser } = useCurrentUser({ enabled: false })

	const defaultValues = useMemo(() => {
		return userRoles.reduce((acc, role) => {
			if (!role.id) return acc
			const checked = roles?.some(({ id }) => id === role.id)
			return { ...acc, [role.id]: checked }
		}, {})
	}, [roles, userRoles])

	const userServiceRoles = useMemo(() => {
		return userRoles.reduce<TGetUserRolesResponseContent>((acc, pre) => {
			const checked: boolean = roles?.some(({ id }) => id === pre?.id)

			return checked ? [...acc, pre] : [...acc]
		}, [])
	}, [roles, userRoles])

	const groupedUserRoles = useMemo(() => {
		return groupUserRolesByServiceShortName(userRoles)
	}, [userRoles])

	const groupedUserRolesSaved = useMemo(() => {
		return groupUserRolesByServiceShortName(userServiceRoles)
	}, [userServiceRoles])

	const methods = useForm({ defaultValues })
	const { formState } = methods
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
			await refetchCurrentUser()
			setIsError(false)
			setIsOpenEdit(false)
			reset(value) // TODO: Temporary, update later when api is ready
		} catch (error) {
			console.error(error)
			setIsError(true)
		}
	}

	useEffect(() => {
		reset(defaultValues)
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [defaultValues])

	return (
		<ScrollArea className='tw-flex tw-h-full tw-flex-col tw-gap-4 tw-px-6 tw-py-4'>
			<div className='tw-relative tw-flex tw-flex-col tw-gap-4'>
				<SettingHeader title={t(`role.common.title`)} hint={t(`role.common.hint`)} />
				<FormShell
					draftTopic={isOpenEdit ? `internal/user/${user.sid}/roles` : undefined}
					form={methods}
					isReleaseConfirm={isReleaseConfirm}
					onChangeReleaseConfirm={releasing => setIsReleaseConfirm(releasing)}
					onSubmit={onSubmitHandler}
					onLockingChange={isLocking => setIsLocking(isLocking)}
					onDeleteDraft={() => {
						setIsLocking(false)
						queryClient.invalidateQueries({ queryKey: ['user'] })
					}}
				>
					<p
						className={classNames(
							'tw-mb-3 tw-rounded tw-bg-theme-danger-base015 tw-px-4 tw-py-3 tw-text-[0.9375rem]/[1.45] tw-text-danger-strong2',
							{
								'tw-hidden': company
							}
						)}
					>
						{t('role.common.not_yet_assigned_to_company')}
					</p>
					{company && isLoading && <Skeleton height={35} containerClassName='tw-w-full' count={5} />}
					{company && !isLoading && (
						<SettingFormProvider isOpenEdit={isOpenEdit} setIsOpenEdit={setIsOpenEdit}>
							<div
								className={classNames('tw-flex tw-w-full tw-flex-col tw-gap-4 tw-px-4 tw-py-3', {
									'tw-hidden': isOpenEdit
								})}
							>
								{groupedUserRolesSaved && Object.entries(groupedUserRolesSaved).length > 0 ? (
									Object.entries(groupedUserRolesSaved).map(([serviceShortName, userServiceRoles]) => {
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
													<div className='tw-flex'>
														<h3 className='tw-flex-1 tw-text-center  tw-text-primary-strong2'>
															{t('role.common.company_role')}
														</h3>
														<h3 className='tw-flex-1 tw-text-center tw-text-primary-strong2'>
															{t('role.common.user_role')}
														</h3>
													</div>
													{userServiceRoles?.map(({ companyRole, id, type }) => {
														const code = `${serviceShortName}_${companyRole?.type}_${type}`
														if (isHideRoleCode(code)) return null
														return (
															<Fragment key={id}>
																<div className={classNames('tw-flex')}>
																	<p className='tw-flex-1 tw-text-center tw-text-positive-normal'>
																		{t(`role.service.${serviceShortName}.${companyRole?.type}.name`)}
																	</p>
																	<p className='tw-flex-1 tw-text-center tw-text-positive-normal'>
																		{t(`role.service.${serviceShortName}.${companyRole?.type}.${type}.name`)}
																	</p>
																</div>
															</Fragment>
														)
													})}
												</div>
											</fieldset>
										)
									})
								) : (
									<p className='tw-text-positive-normal'>{t('role.common.no_user_roles_assigned')}</p>
								)}
							</div>
							<SettingFormField isOnlyChildren>
								<div className='tw-flex tw-w-full tw-flex-col tw-gap-4 tw-px-4 tw-py-3'>
									{groupedUserRoles &&
										Object.entries(groupedUserRoles).map(([serviceShortName, userRoles]) => {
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
																	<div className='tw-text-positive-normal'>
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
															<h3 className='tw-flex-1 tw-text-center tw-text-primary-strong2'>
																{t('role.common.user_role')}
															</h3>
														</div>

														{userRoles?.map(role => {
															const code = `${serviceShortName}_${role.companyRole?.type}_${role.type}`
															if (isHideRoleCode(code)) return null
															return (
																<CheckboxRoleField
																	key={role.id}
																	code={code}
																	serviceShortName={serviceShortName}
																	name={role?.id?.toString() || ''}
																	userRole={role}
																	companyRole={role.companyRole}
																	control={methods.control}
																	isDisabled={!company.roles?.some(({ id }) => id === role.companyRole?.id)}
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
					)}
					<p
						className={classNames(
							'tw-mb-3 tw-rounded tw-bg-theme-danger-base015 tw-px-4 tw-py-3 tw-text-[0.9375rem]/[1.45] tw-text-danger-strong2',
							{
								'tw-hidden': !isError
							}
						)}
					>
						This role cannot be granted to the user because the company does not have the corresponding company role.
					</p>
					<div
						className={classNames('tw-flex tw-w-full tw-justify-end tw-gap-4 tw-px-4', { 'tw-hidden': !isOpenEdit })}
					>
						<button disabled={formState.isSubmitting} type='submit'>
							{formState.isSubmitting ? (
								<Spinner color='#f8951d' type='border' size='sm' />
							) : (
								<Check className='tw-cursor-pointer tw-text-positive-weak tw-ease-linear hover:tw-text-success-strong1' />
							)}
						</button>
						<button
							onClick={() => {
								setIsOpenEdit(false)
								setIsError(false)
							}}
							type='button'
						>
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
