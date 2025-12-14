import { useGetCompanyByNamePartial } from '@/api'

export const useGetCompanyByName = (namePartial: string, options?: { enabled: boolean }) => {
	const { data, isLoading, isError } = useGetCompanyByNamePartial({ namePartial, limit: 1 }, options)
	return { data: data?.rows[0] || undefined, isLoading, isError: isError || !data?.rows[0] }
}

export const useGetCompaniesByName = (namePartial: string, limit: number, options?: { enabled: boolean }) => {
	const { data, isLoading, isError } = useGetCompanyByNamePartial({ namePartial, limit }, options)
	return { data: data?.rows || undefined, isLoading, isError: isError || !data?.rows }
}
