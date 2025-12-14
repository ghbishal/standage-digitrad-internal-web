import { useEffect, useState } from 'react'
import dayjs from 'dayjs'
import { InfiniteData } from '@tanstack/react-query'
import { checkIsDisabled, DEFAULT_EMPTY_STRING } from '@/utilities'
import { TGetUserListResponseContent, TUserList } from '@/models'

export type IClientUser = {
	sid: string
	firstName: string
	lastName: string
	lastNameAndNative?: string
	lastNameNative?: string
	companyName: string
	companyUuid: string
	orgUnitSid: string
	lastLogin: string
	updatedAt: string
	email: string
	companyJoinedAt: string
	isDisabled?: boolean
	isCompanyDisabled?: boolean
}

type IClientGetUsers = {
	users: IClientUser[]
	usersOrigin: TUserList
}

export const useGetUsersTransform = (getUsers?: InfiniteData<TGetUserListResponseContent | undefined>) => {
	const [data, setData] = useState<IClientGetUsers>()

	useEffect(() => {
		if (getUsers) {
			const infiniteUsers = structuredClone(getUsers).pages.flatMap(page => page?.rows ?? [])
			const newData: IClientGetUsers = {
				users: infiniteUsers.map(
					({
						sid,
						firstName,
						firstNameNative,
						lastName,
						lastNameNative,
						company,
						lastLoggedInAt,
						updatedAt,
						email,
						companyJoinedAt,
						disabledAt
					}) => ({
						sid,
						firstName: `${firstName}${firstNameNative ? ` (${firstNameNative})` : ''}` || DEFAULT_EMPTY_STRING,
						lastNameAndNative: `${lastName}${lastNameNative ? ` (${lastNameNative})` : ''}` || DEFAULT_EMPTY_STRING,
						lastName: lastName || DEFAULT_EMPTY_STRING,
						lastNameNative: lastNameNative || DEFAULT_EMPTY_STRING,
						companyName:
							`${company?.companyName ?? ''}${company?.companyNameNative ? ` (${company?.companyNameNative})` : ''}` ||
							DEFAULT_EMPTY_STRING,
						companyUuid: company?.uuid || '',
						orgUnitSid: company?.sid || '',
						lastLogin: lastLoggedInAt ? dayjs(lastLoggedInAt).format('YYYY/MM/DD HH:mm') : DEFAULT_EMPTY_STRING,
						updatedAt: updatedAt ? dayjs(updatedAt).format('YYYY/MM/DD') : DEFAULT_EMPTY_STRING,
						email,
						companyJoinedAt: companyJoinedAt ? dayjs(companyJoinedAt).format('YYYY/MM/DD') : DEFAULT_EMPTY_STRING,
						isDisabled: disabledAt ? checkIsDisabled(disabledAt) : false,
						isCompanyDisabled: company?.disabledAt ? checkIsDisabled(company?.disabledAt) : false
					})
				),
				usersOrigin: infiniteUsers
			}
			setData(newData)
		}
	}, [getUsers])

	return data
}
