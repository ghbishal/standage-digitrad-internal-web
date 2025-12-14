import {
	ClientPathsMap,
	TApiRequestContent,
	TApiRequestParameters,
	TApiResponseContent
} from '@standage-jp/digitrad-ui/apiSdk'

export type TGetBankAccountsResponseContent = TApiResponseContent<ClientPathsMap['admin'], '/v1/bank-accounts', 'get'>
export type TBankAccounts = NonNullable<TGetBankAccountsResponseContent['rows']>
export type TBankAccountDetail = TBankAccounts[0]

export type TGetBankAccountsRequestParameters = TApiRequestParameters<
	ClientPathsMap['admin'],
	'/v1/bank-accounts',
	'get'
>
export type TGetBankAccountsQuery = NonNullable<TGetBankAccountsRequestParameters>['query']

export type TAddBankAccountRequestPayload = TApiRequestContent<ClientPathsMap['admin'], '/v1/bank-accounts', 'post'>
export type TAddBankAccountResponsePayload = TApiResponseContent<ClientPathsMap['admin'], '/v1/bank-accounts', 'post'>

export type TEditBankAccountRequestPayload = TApiRequestContent<
	ClientPathsMap['admin'],
	'/v1/bank-accounts/{bankAccountId}',
	'patch'
>
export type TEditBankAccountResponsePayload = TApiResponseContent<
	ClientPathsMap['admin'],
	'/v1/bank-accounts/{bankAccountId}',
	'patch'
>
