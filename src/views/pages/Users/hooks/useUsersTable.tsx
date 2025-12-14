import { BodyRow, DefaultComp, HeaderItem } from '@standage-jp/digitrad-ui'
import { IClientUser } from './useGetUsersTransform'
import { useRecoilValue, useSetRecoilState } from 'recoil'
import { UserAction, UserState } from '../store'
import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { OverFlowTextEllipsisWithTooltip } from '@/views/common/components/OverFlowTextEllipsisWithTooltip'
import { DEFAULT_EMPTY_STRING } from '@/utilities'
import { TUserListSortBy } from '@/models'
import { DisplayNameInTable } from '@/views/common/components/DisplayNameInTable'

export const useUsersTable = (tableData: IClientUser[] = []) => {
	const { t } = useTranslation()
	const setUsersTableQuery = useSetRecoilState(UserState.usersTableQuery)
	const tableSortStatus = useRecoilValue(UserAction.getUsersTableSortStatus)
	const dataComps: { [x: string]: DefaultComp } = {
		TEXT_TOOLTIP_OVERFLOW: OverFlowTextEllipsisWithTooltip as DefaultComp,
		USER_NAME: DisplayNameInTable as DefaultComp,
		COMPANY_NAME: DisplayNameInTable as DefaultComp
	}

	const generateData = (data: IClientUser[]) => {
		return data.map(
			({
				sid,
				firstName,
				lastName,
				companyName,
				orgUnitSid,
				lastLogin,
				updatedAt,
				email,
				lastNameAndNative,
				lastNameNative,
				companyJoinedAt,
				isDisabled,
				isCompanyDisabled
			}) => {
				const rowList: BodyRow = [
					{
						cellId: '1',
						componentType: 'USER_NAME',
						propsData: {
							text: firstName,
							isDisabled: isDisabled,
							tooltipText: firstName
						}
					},
					{
						cellId: '2',
						componentType: 'TEXT_TOOLTIP_OVERFLOW',
						propsData: {
							text: lastNameAndNative
						},
						filters: [
							{
								key: 'namePartial',
								value: lastName
							},
							{
								key: 'namePartial',
								value: lastNameNative !== DEFAULT_EMPTY_STRING ? lastNameNative : ''
							}
						]
					},
					{
						cellId: '3',
						componentType: 'TEXT_TOOLTIP_OVERFLOW',
						propsData: {
							text: email
						}
					},
					{
						cellId: '4',
						componentType: 'COMPANY_NAME',
						propsData: {
							text: companyName,
							orgUnitSid,
							hasLink: true,
							isDisabled: isCompanyDisabled,
							tooltipText: companyName
						},
						filters: [
							...(orgUnitSid
								? [
										{
											key: 'orgUnitSid',
											value: orgUnitSid,
											title: companyName
										}
									]
								: [])
						]
					},
					{
						cellId: '5',
						text: companyJoinedAt,
						isMaxContent: true
					},
					{
						cellId: '6',
						text: lastLogin,
						isMaxContent: true
					},
					{
						cellId: '7',
						text: updatedAt,
						isMaxContent: true
					}
				]

				return {
					id: sid,
					rowList
				}
			}
		)
	}

	const headers: Partial<HeaderItem>[] = useMemo(() => {
		return [
			{
				field: 'firstName',
				position: 'start',
				title: t(`users.list.table.first_name`),
				widthRange: ['16%', '16%'],
				hasSort: true,
				config: {
					isHoverTitle: true
				}
			},
			{
				field: 'lastName',
				position: 'start',
				title: t(`users.list.table.last_name`),
				widthRange: ['16%', '16%'],
				hasSort: true,
				config: {
					isHoverTitle: true
				}
			},
			{
				field: 'email',
				position: 'start',
				title: t(`users.list.table.email`),
				widthRange: [100, 200],
				hasSort: true,
				config: {
					isHoverTitle: true
				}
			},
			{
				field: 'companyName',
				position: 'start',
				title: t(`users.list.table.company_name`),
				widthRange: ['16%', '16%']
			},
			{
				field: 'companyJoinedAt',
				position: 'start',
				title: t(`users.list.table.joined_company_at`)
			},
			{
				field: 'lastLogin',
				position: 'start',
				title: t(`users.list.table.last_login`)
			},
			{
				field: 'updatedAt',
				hasSort: true,
				position: 'start',
				title: t(`users.list.table.last_updated_at`),
				config: {
					isHoverTitle: true
				}
			}
		]
	}, [t])

	const onUpdateSort = useCallback(
		(value: { field: string; sortStatus: number }) => {
			const { field: sortBy, sortStatus } = value
			setUsersTableQuery(currQuery => {
				const newQuery = structuredClone(currQuery)
				newQuery.sortBy = sortBy as TUserListSortBy
				newQuery.asc = sortStatus === 1
				return newQuery
			})
		},
		[setUsersTableQuery]
	)

	return {
		data: generateData(tableData),
		dataComps,
		headers,
		tableSortStatus,
		onUpdateSort
	}
}
