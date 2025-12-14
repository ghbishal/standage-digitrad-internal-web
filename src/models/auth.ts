import { ClientPathsMap, TApiResponseContent } from '@standage-jp/digitrad-ui/apiSdk'

export type TGetMeResponseContent = TApiResponseContent<ClientPathsMap['admin'], '/v1/me', 'get'>

export type TGetUserRolesResponseContent = TApiResponseContent<
	ClientPathsMap['admin'],
	'/v1/definitions/user-roles',
	'get'
>

export type TGetCompanyRolesResponseContent = TApiResponseContent<
	ClientPathsMap['admin'],
	'/v1/definitions/company-roles',
	'get'
>

export type TGetCountriesResponseContent = TApiResponseContent<
	ClientPathsMap['admin'],
	'/v1/definitions/countries',
	'get'
>

export type TGetCompanySizesResponseContent = TApiResponseContent<
	ClientPathsMap['admin'],
	'/v1/definitions/company-sizes',
	'get'
>

export type TGetCompanyIndustriesResponseContent = TApiResponseContent<
	ClientPathsMap['admin'],
	'/v1/definitions/company-industries',
	'get'
>
