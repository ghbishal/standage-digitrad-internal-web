import { currencyPaths } from '@/api'
import { ExternalClientPathsMap } from '@/configs/networkManager'
import { TApiResponseContent } from '@standage-jp/digitrad-ui/apiSdk'

export type TGetCurrenciesResponseContent = TApiResponseContent<
	ExternalClientPathsMap['currency'],
	typeof currencyPaths.getCurrencies,
	'get'
>
export type TCurrencyList = TGetCurrenciesResponseContent['currencies']
export type TCurrency = TCurrencyList[0]
