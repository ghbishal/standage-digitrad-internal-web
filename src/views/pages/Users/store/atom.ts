import { atom } from 'recoil'
import { TGetUserListQuery, TUserDetail } from '@/models'

const usersTableQuery = atom<TGetUserListQuery>({
	key: 'usersTableQueryAtom',
	default: {
		sortBy: 'id',
		asc: true,
		namePartial: '',
		emailPartial: '',
		orgUnitSid: '',
		roleId: [],
		joinCompanyStartTs: undefined,
		joinCompanyEndTs: undefined,
		includeDisabled: undefined
	}
})

const usersTableCompanyFilterSearch = atom<string>({
	key: 'usersTableCompanyFilterSearchAtom',
	default: ''
})

export const userDetail = atom<TUserDetail | null>({
	key: 'userDetail',
	default: null
})

const UserState = {
	userDetail,
	usersTableQuery,
	usersTableCompanyFilterSearch
}
export default UserState
