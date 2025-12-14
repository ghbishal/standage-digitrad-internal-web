import { useGetUserBySid } from '@/api'
import { TGetUserListQuery } from '@/models'

export const useGetUser = (sid: string, params?: TGetUserListQuery) => {
	const { data, isLoading, isError } = useGetUserBySid(sid, params)
	return { data: data?.rows[0] || undefined, isLoading, isError: isError || !data?.rows[0] }
}
