import { atom } from 'recoil'
import { TCompanyDetail, TCompanyListQuery } from '@/models'

const companiesTableQuery = atom<TCompanyListQuery>({
	key: 'companiesTableQueryAtom',
	default: {
		sortBy: 'id',
		asc: true,
		namePartial: '',
		roleId: [],
		includeDisabled: undefined
	}
})

export const companyDetail = atom<TCompanyDetail | null>({
	key: 'companyDetail',
	default: null
})

const CompanyState = {
	companiesTableQuery,
	companyDetail
}

export default CompanyState
