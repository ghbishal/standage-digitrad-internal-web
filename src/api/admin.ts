import { socketInstance, tokenInstance } from '@/configs/networkManager'
import { queryClient } from '@/main'
import { TGetMeResponseContent } from '@/models'
import useGlobalState from '@/store/useGlobalState'
import { useMutation, UseMutationOptions, UseQueryOptions } from '@tanstack/react-query'
import { useCurrentUser as useGetMe } from '@standage-jp/digitrad-ui/hooks'

export const useCurrentUser = (
	options?: Omit<UseQueryOptions<TGetMeResponseContent | undefined>, 'queryKey' | 'queryFn'>
) => {
	const { enabled = true, ...restOptions } = options || {}
	const currentUuidEnv = useGlobalState(state => state.currentUuidEnv)
	return useGetMe({
		enabled: enabled && !!currentUuidEnv,
		...restOptions
	})
}

export const useLogout = (options?: Omit<UseMutationOptions, 'mutationFn'>) => {
	return useMutation({
		mutationFn: () => tokenInstance.logout(),
		onSuccess: () => {
			if (socketInstance) socketInstance.close()
			queryClient
				.getQueryCache()
				.findAll({ queryKey: ['me'] })
				.forEach(query => query.reset())
		},
		...options
	})
}
