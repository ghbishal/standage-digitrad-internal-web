import { queryClient } from '@/main'
import { TAddBankAccountRequestPayload, TEditBankAccountRequestPayload, TGetBankAccountsQuery } from '@/models'
import { useInfiniteQuery, useMutation } from '@tanstack/react-query'
import { networkManagerInstance } from '@/configs/networkManager'

const adminInstance = networkManagerInstance.getSDKClientInstance('admin')

export const useGetBankAccounts = (params: TGetBankAccountsQuery, options?: { enabled: boolean }) => {
	return useInfiniteQuery({
		queryKey: ['bank-accounts', params],
		queryFn: async ({ pageParam }) => {
			const { data } = await adminInstance.GET('/v1/bank-accounts', {
				params: {
					query: {
						page: pageParam,
						...params
					}
				}
			})
			return data
		},
		initialPageParam: 1,
		getNextPageParam: data => {
			if (!data) return undefined
			const { limit = 25, page = 1, count = 1 } = data
			return limit * page < count ? page + 1 : undefined
		},
		staleTime: Infinity,
		gcTime: 0,
		...options
	})
}

export const useAddBankAccount = () =>
	useMutation({
		mutationFn: async (body: TAddBankAccountRequestPayload) => {
			const { data } = await adminInstance.POST('/v1/bank-accounts', {
				body
			})
			return data
		},
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bank-accounts'] })
	})

export const useEditBankAccount = () =>
	useMutation({
		mutationFn: async ({ id, body }: { id: number; body: TEditBankAccountRequestPayload }) => {
			const { data } = await adminInstance.PATCH('/v1/bank-accounts/{bankAccountId}', {
				params: {
					path: {
						bankAccountId: id
					}
				},
				body
			})
			return data
		},
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ['bank-accounts'] })
	})
