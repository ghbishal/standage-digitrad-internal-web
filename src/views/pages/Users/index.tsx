import { FC } from 'react'
import { useTranslation } from 'react-i18next'
import { useRecoilState } from 'recoil'
import { HeaderUsersModal } from './components'
import TableWrapper from '@standage-jp/digitrad-ui/Molecules/TableWrapper'
import TableHeader from '@standage-jp/digitrad-ui/Molecules/TableHeader'
import TableBody from '@standage-jp/digitrad-ui/Molecules/TableBody'
import { HelpCircle } from 'react-feather'
import { useGetUsers } from '@/api'
import { useGetUsersTransform } from './hooks/useGetUsersTransform'
import { useUsersTable } from './hooks/useUsersTable'
import { UserState } from './store'
import { usePermalinkSearch } from '@/views/common/hooks/usePermalinkSearch'
import { useNavigate } from 'react-router-dom'
import { BodyFilterItem, BodyFilterOptions } from '@standage-jp/digitrad-ui'
import { PATH } from '@/router/path'

const DEFAULT_PAGE_LIMIT = 25

const UsersPage: FC = () => {
	const navigate = useNavigate()
	const { t } = useTranslation()
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const [userDetail, setUserDetail] = useRecoilState(UserState.userDetail)

	const [usersTableQuery, setUsersTableQuery] = useRecoilState(UserState.usersTableQuery)
	const { isChecking } = usePermalinkSearch(usersTableQuery, setUsersTableQuery)
	const {
		isLoading,
		isFetching,
		data: getUsersData,
		fetchNextPage,
		hasNextPage
	} = useGetUsers(
		{
			limit: DEFAULT_PAGE_LIMIT,
			includeCompany: true,
			...usersTableQuery,
			includeDisabled: usersTableQuery.includeDisabled ?? true
		},
		{ enabled: !isChecking }
	)

	const { users, usersOrigin } = useGetUsersTransform(getUsersData) ?? {}
	const { data, dataComps, headers, tableSortStatus, onUpdateSort } = useUsersTable(users)

	const onClickRow = (index: number | string) => {
		const user = usersOrigin?.find(user => user.sid === data[Number(index)].id)
		if (user) {
			setUserDetail(user)
			navigate(`${PATH.USER}/${data[Number(index)].id}/edit`)
		}
	}

	const onClickFilter = (type: BodyFilterOptions, item: BodyFilterItem) => {
		setUsersTableQuery(query => {
			const newQuery = structuredClone(query)
			if (type === 'replace') {
				newQuery.namePartial = ''
				newQuery.emailPartial = ''
				newQuery.roleId = []
				newQuery.orgUnitSid = ''
			}

			if (item.key == 'namePartial' || item.key == 'emailPartial' || item.key == 'orgUnitSid') {
				newQuery[item.key] = item.value as string
			}

			return newQuery
		})
	}

	return (
		<div className='tw-flex tw-h-full tw-w-full tw-flex-col tw-items-stretch tw-overflow-hidden tw-rounded-md tw-bg-negative-strong tw-shadow-card'>
			<HeaderUsersModal />
			<TableWrapper sidebarWidth={256} horizontalPaddingTotalWidth={48}>
				<TableHeader headers={headers} tableSortStatus={tableSortStatus} onEmitSortStatus={onUpdateSort} />
				<TableBody
					isLoading={isLoading}
					data={data}
					dataComps={dataComps}
					headers={headers}
					onClickRow={onClickRow}
					onClickFilter={onClickFilter}
					isHighlighHoverRow
					onEmitInfiniteFetchMore={hasNextPage ? fetchNextPage : undefined}
					isInfiniteFetching={isFetching}
				>
					{!isLoading && !data.length && (
						<tr>
							<td colSpan={headers.length + 2}>
								<div className='tw-flex tw-h-[260px] tw-flex-col tw-items-center tw-justify-center tw-gap-[10px] tw-text-center'>
									<HelpCircle size={48} color={'#0d17264d'} />
									<span>{t('common.search.no_result')}</span>
									<small>{t('common.search.try_adjusting')}</small>
								</div>
							</td>
						</tr>
					)}
				</TableBody>
			</TableWrapper>
		</div>
	)
}
export default UsersPage
