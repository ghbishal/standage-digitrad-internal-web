import { useSearchCompanies } from '@/api'
import { TCompanyListQuery } from '@/models'

export const useGetCompanyBySid = (sid: string, params?: TCompanyListQuery) => {
	const { data, isLoading } = useSearchCompanies(
		{ limit: 1, sortBy: 'updatedAt', asc: false, sids: [sid], ...params },
		{ enabled: !!sid }
	)
	return { data: data?.rows[0] || undefined, isLoading }
}
