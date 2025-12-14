import { useGetUserByEmail } from '@/api'

export const useGetUserByEmailPartial = (emailPartial: string, options?: { enabled: boolean }) => {
	const { data, isLoading, isError } = useGetUserByEmail({ emailPartial: emailPartial }, options)
	return { data: data?.rows[0] || undefined, isLoading, isError: isError || !data?.rows[0] }
}

export const useGetUserByEmailExist = (email: string, options?: { enabled: boolean }) => {
	const { data, isLoading, isError } = useGetUserByEmail({ email: [email] }, options)
	return { data: data?.rows[0] || undefined, isLoading, isError: isError || !data?.rows[0] }
}
