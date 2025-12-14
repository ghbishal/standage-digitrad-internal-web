import { useQuery } from '@tanstack/react-query'
import { networkManagerInstance, ExternalClientPathsMap } from '@/configs/networkManager'

const adminInstance = networkManagerInstance.getSDKClientInstance('admin')

export const adminDefPaths = Object.freeze({
	getUserRoles: `/v1/definitions/user-roles`,
	getCountries: `/v1/definitions/countries`,
	getCompanySizes: `/v1/definitions/company-sizes`,
	getCompanyIndustries: `/v1/definitions/company-industries`,
	getCompanyRoles: `/v1/definitions/company-roles`
}) satisfies Record<string, keyof ExternalClientPathsMap['admin']>

export const useGetUserRoles = (options?: { enabled: boolean }) =>
	useQuery({
		queryKey: ['userRoles'],
		queryFn: async () => {
			const { data } = await adminInstance.GET(adminDefPaths.getUserRoles, {})
			return data
		},
		staleTime: Infinity, // Will not re-fetch when window refocuses
		gcTime: Infinity, // Allow this to be used in seperate component without re-fetch new data but to get new data should refresh the whole page
		...options
	})

export const useGetCountries = (options?: { enabled: boolean }) =>
	useQuery({
		queryKey: ['countries'],
		queryFn: async () => {
			const { data } = await adminInstance.GET(adminDefPaths.getCountries, {})
			return data
		},
		staleTime: Infinity, // Will not re-fetch when window refocuses
		gcTime: Infinity, // Allow this to be used in seperate component without re-fetch new data but to get new data should refresh the whole page
		...options
	})

export const useGetCompanySizes = (options?: { enabled: boolean }) =>
	useQuery({
		queryKey: ['getCompanySizes'],
		queryFn: async () => {
			const { data } = await adminInstance.GET(adminDefPaths.getCompanySizes, {})
			return data
		},
		staleTime: Infinity, // Will not re-fetch when window refocuses
		gcTime: Infinity, // Allow this to be used in seperate component without re-fetch new data but to get new data should refresh the whole page
		...options
	})

export const useGetCompanyIndustries = (options?: { enabled: boolean }) =>
	useQuery({
		queryKey: ['companyIndustries'],
		queryFn: async () => {
			const { data } = await adminInstance.GET(adminDefPaths.getCompanyIndustries, {})
			return data
		},
		staleTime: Infinity, // Will not re-fetch when window refocuses
		gcTime: Infinity, // Allow this to be used in seperate component without re-fetch new data but to get new data should refresh the whole page
		...options
	})

export const useGetCompanyRoles = (options?: { enabled: boolean }) =>
	useQuery({
		queryKey: ['companyRoles'],
		queryFn: async () => {
			const { data } = await adminInstance.GET(adminDefPaths.getCompanyRoles, {})
			return data
		},
		staleTime: Infinity,
		gcTime: Infinity,
		...options
	})
