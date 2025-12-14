import { TApiRequestContent, TApiRequestParameters, TApiResponseContent } from '@standage-jp/digitrad-ui/apiSdk'
import { companyPaths } from '@/api'
import { ExternalClientPathsMap } from '@/configs/networkManager'

export type TGetCompanyListResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof companyPaths.getCompanies,
	'get'
>
export type TCompanyList = TGetCompanyListResponseContent['rows']
export type TCompanyDetail = TCompanyList[0]
export type TCompanyDetailRoles = TCompanyDetail['roles']

export type TGetCompanyListParameters = TApiRequestParameters<
	ExternalClientPathsMap['internal'],
	typeof companyPaths.getCompanies,
	'get'
>
export type TCompanyListQuery = NonNullable<NonNullable<TGetCompanyListParameters>['query']>
export type TCompanyListSortBy = TCompanyListQuery['sortBy']

export type TGetCompanyByIdResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof companyPaths.getCompanyByUuid,
	'get'
>

export type TAddCompanyRequestContent = TApiRequestContent<
	ExternalClientPathsMap['internal'],
	typeof companyPaths.addCompany,
	'post'
>
export type TAddCompanyResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof companyPaths.addCompany,
	'post'
>

export type TEditCompanyRequestContent = TApiRequestContent<
	ExternalClientPathsMap['internal'],
	typeof companyPaths.editCompany,
	'patch'
>
export type TEditCompanyResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof companyPaths.editCompany,
	'patch'
>

export type TEditRolesCompanyRequestContent = TApiRequestContent<
	ExternalClientPathsMap['internal'],
	typeof companyPaths.editRolesCompany,
	'put'
>
export type TEditRolesCompanyResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof companyPaths.editRolesCompany,
	'put'
>

export type TGetFwdCompanyInfoResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof companyPaths.getFwdCompanyInfo,
	'get'
>

export type TEditFwdCompanyInfoRequestContent = TApiRequestContent<
	ExternalClientPathsMap['internal'],
	typeof companyPaths.editFwdCompanyInfo,
	'put'
>
export type TEditFwdCompanyInfoResponseContent = TApiResponseContent<
	ExternalClientPathsMap['internal'],
	typeof companyPaths.editFwdCompanyInfo,
	'put'
>
