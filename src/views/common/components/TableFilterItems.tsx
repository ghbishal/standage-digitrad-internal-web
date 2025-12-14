import React, { FC, useMemo } from 'react'
import { Check, HelpCircle } from 'react-feather'
import { useTranslation } from 'react-i18next'
import classNames from 'classnames'
import { Checkbox } from '@standage-jp/digitrad-ui/Control/Checkbox'
import UserAvatar from '@standage-jp/digitrad-ui/Molecules/UserAvatar'
import { InputSearch } from '@standage-jp/digitrad-ui/Form/Inputs/InputSearch'
import { ScrollArea, ScrollBar } from '@standage-jp/digitrad-ui/shadcnUI/scroll-area'
import { useRecoilState } from 'recoil'
import { UserState } from '@/views/pages/Users/store'
import { UserFilterMenu } from '@/views/pages/Users/hooks/useGetFilterControlOptions'
import { FilterComponentProps } from '@standage-jp/digitrad-ui/Control/FilterMenu'
import { CompanyFilterMenu } from '@/views/pages/Company/hooks/useGetFilterControlOptions'

export const CompanyFilter: FC<FilterComponentProps<UserFilterMenu, 'orgUnitSid'>> = ({
	data: companies = [],
	selectedValues = [],
	onValueChange
}) => {
	const [search, setSearch] = useRecoilState(UserState.usersTableCompanyFilterSearch)
	const selectedIdHashMap = useMemo(() => new Set(selectedValues), [selectedValues])
	const { t } = useTranslation()

	return (
		<div>
			<div className='tw-flex tw-min-h-[48px] tw-items-center tw-justify-center tw-gap-2 tw-p-3 tw-text-sm tw-text-positive-normal'>
				<span>{t('common.search.selected')}</span>
				{selectedValues.length === 0 ? (
					<span className='tw-select-none tw-rounded-[100px] tw-border tw-border-dashed tw-border-trans-weak tw-px-3 tw-py-1.5 tw-text-xs tw-text-[#0D172680]'>
						{t('common.search.none')}
					</span>
				) : (
					<div className='tw-flex'>
						{companies
							.filter(company => selectedIdHashMap.has(company.value))
							.map((selectedCompany, index) => (
								<UserAvatar
									className={classNames(
										'tw-flex tw-items-center tw-rounded-full tw-border-[1.5px] tw-border-negative-strong',
										{ '-tw-ml-2.5	': index }
									)}
									key={selectedCompany.value}
									avatar={selectedCompany.photo}
									companyName={selectedCompany.label}
									isCompanyAvatar
									avatarSize={24}
								/>
							))}
					</div>
				)}
			</div>
			<div className='tw-px-6 tw-pb-4'>
				<InputSearch
					value={search}
					onEmitSearch={({ search }) => setSearch(search)}
					debounce={1000}
					placeholder={t('common.search.filter')}
				/>
			</div>
			<ScrollArea className='tw-px-6'>
				<div className='tw-flex tw-h-[208px] tw-flex-col tw-gap-1'>
					{companies.map(company => (
						<div
							onClick={() => onValueChange([company.value])}
							key={company.value}
							className={classNames(
								'tw-flex tw-cursor-pointer tw-items-center tw-justify-between tw-rounded-[3px] tw-px-2.5 tw-py-1.5 tw-text-positive-normal',
								{
									'tw-bg-option-active tw-text-positive-strong': selectedIdHashMap.has(company.value),
									'tw-bg-option-hover hover:tw-bg-option-hover2 hover:tw-text-positive-strong': !selectedIdHashMap.has(
										company.value
									)
								}
							)}
						>
							<UserAvatar
								className='tw-flex tw-items-center tw-gap-2 [&_.companyName]:tw-text-sm'
								avatar={company.photo}
								showCompany
								companyName={company.label}
								isCompanyAvatar
								avatarSize={24}
							/>
							{selectedIdHashMap.has(company.value) && <Check size={14} className='tw-text-primary-strong2' />}
						</div>
					))}
					{!!search && !companies.length && (
						<div className='tw-m-auto tw-flex tw-flex-col tw-items-center tw-justify-center tw-gap-2'>
							<HelpCircle size={48} color={'#0d17264d'} />
							<span>{t('common.search.no_result')}</span>
							<small>{t('common.search.try_adjusting')}</small>
						</div>
					)}
				</div>
				<ScrollBar orientation='vertical' />
			</ScrollArea>
		</div>
	)
}

CompanyFilter.displayName = 'CompanyFilter'

export const UserRoleFilter: FC<FilterComponentProps<UserFilterMenu, 'roleId'>> = ({
	data,
	selectedValues,
	onValueChange
}) => {
	const selectedIdHashMap = useMemo(() => new Set(selectedValues), [selectedValues])

	return (
		<ScrollArea className='tw-py-1'>
			<div className='tw-flex tw-max-h-[240px] tw-flex-col tw-gap-1'>
				{data.map(({ service, companies = [] }) => (
					<div className='tw-mx-3 tw-rounded-[8px] tw-bg-option-hover tw-p-3' key={service}>
						<h3 className='tw-mb-2 tw-text-h3 tw-text-primary-strong1'>{service}</h3>
						<div className='tw-flex tw-flex-col tw-gap-2'>
							{companies.map(({ name, roles = [] }) => (
								<div className='tw-ml-4' key={name}>
									<h4 className='tw-mb-2 tw-text-h4'>{name}</h4>
									<div className='tw-flex tw-flex-col tw-gap-2'>
										{roles.map(({ id, title }) => (
											<label
												className='tw-ml-4 tw-flex tw-cursor-pointer tw-select-none tw-items-center tw-gap-2'
												key={id}
											>
												<Checkbox
													checked={selectedIdHashMap.has(id)}
													onChange={event => {
														const isChecked = event.target.checked
														if (isChecked) {
															onValueChange([...selectedValues, id])
														} else {
															onValueChange(selectedValues.filter(value => value !== id))
														}
													}}
												/>
												<span className='tw-text-base'>{title}</span>
											</label>
										))}
									</div>
								</div>
							))}
						</div>
					</div>
				))}
			</div>
			<ScrollBar orientation='vertical' />
		</ScrollArea>
	)
}

UserRoleFilter.displayName = 'UserRoleFilter'

export const CompanyRoleFilter: FC<FilterComponentProps<CompanyFilterMenu, 'roleId'>> = ({
	data,
	selectedValues,
	onValueChange
}) => {
	const selectedIdHashMap = useMemo(() => new Set(selectedValues), [selectedValues])

	return (
		<ScrollArea className='tw-py-1'>
			<div className='tw-flex tw-max-h-[240px] tw-flex-col tw-gap-1'>
				{data.map(({ service, companies = [] }) => (
					<div className='tw-mx-3 tw-rounded-[8px] tw-bg-option-hover tw-p-3' key={service}>
						<h3 className='tw-mb-2 tw-text-h3 tw-text-primary-strong1'>{service}</h3>
						<div className='tw-flex tw-flex-col tw-gap-2'>
							{companies.map(({ id, title }) => (
								<label className='tw-ml-4 tw-flex tw-cursor-pointer tw-select-none tw-items-center tw-gap-2' key={id}>
									<Checkbox
										checked={selectedIdHashMap.has(id)}
										onChange={event => {
											const isChecked = event.target.checked
											if (isChecked) {
												onValueChange([...selectedValues, id])
											} else {
												onValueChange(selectedValues.filter(value => value !== id))
											}
										}}
									/>
									<span className='tw-text-base'>{title}</span>
								</label>
							))}
						</div>
					</div>
				))}
			</div>
			<ScrollBar orientation='vertical' />
		</ScrollArea>
	)
}

CompanyRoleFilter.displayName = 'CompanyRoleFilter'

export const CompanyDisplayData = ({
	displayData = []
}: {
	displayData: {
		label: string
		value: string
		photo?: string
	}[]
}) => {
	return (
		<span className='tw-flex tw-items-center'>
			{displayData.slice(0, 3).map(({ value, photo, label }, index) => (
				<UserAvatar
					className={classNames('tw-flex tw-items-center tw-rounded-full tw-border-[1.5px] tw-border-negative-strong', {
						'-tw-ml-2.5': index
					})}
					key={value}
					avatar={photo}
					companyName={label}
					isCompanyAvatar
					avatarSize={24}
				/>
			))}
			{displayData.length > 3 && (
				<span className='-tw-ml-1.5 tw-rounded-[100px] tw-bg-primary-strong1 tw-px-[4.5px] tw-py-[1px] tw-text-[11.25px]/[12.5px] tw-font-bold tw-text-negative-strong tw-shadow-focusThinWeakPrimary'>
					{`+${displayData.length - 3}`}
				</span>
			)}
		</span>
	)
}

export const RoleDisplayData = ({
	displayData = []
}: {
	displayData: {
		id: string
		title: string
	}[]
}) => {
	return (
		<span className='tw-flex tw-items-center tw-gap-1'>
			<span className='tw-line-clamp-1 tw-text-primary-strong2'>
				{displayData
					.slice(0, 2)
					.map(({ title }) => title)
					.join(',')}
			</span>
		</span>
	)
}
