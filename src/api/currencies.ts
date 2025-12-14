import Restful from '@/configs/restful'
import { useQuery } from '@tanstack/react-query'
import queryRetry from '@/configs/queryRetry'
import { AxiosError } from 'axios'
import { ExternalClientPathsMap } from '@/configs/networkManager'
import { TGetCurrenciesResponseContent } from '@/models'

const { REACT_APP_CURRENCY_BACKEND_URL } = import.meta.env

export const currencyPaths = Object.freeze({
	getCurrencies: '/v1/currencies'
}) satisfies Record<string, keyof ExternalClientPathsMap['currency']>

class Currency extends Restful {
	public getCurrencies() {
		return super.getRequest<TGetCurrenciesResponseContent>(
			{},
			{
				path: currencyPaths.getCurrencies
			}
		)
	}
}

const currencyApi = new Currency(REACT_APP_CURRENCY_BACKEND_URL)

export const useGetCurrencies = (options?: { enabled: boolean }) =>
	useQuery<TGetCurrenciesResponseContent, AxiosError, TGetCurrenciesResponseContent>({
		queryKey: ['currencies'],
		queryFn: () => currencyApi.getCurrencies(),
		retry: queryRetry,
		staleTime: Infinity, // Will not re-fetch when window refocuses
		gcTime: Infinity, // Allow this to be used in seperate component without re-fetch new data but to get new data should refresh the whole page
		...options
	})
