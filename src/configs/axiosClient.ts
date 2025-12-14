import axios, { AxiosError, AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { API_STATUS_CODE, AUTH, postMessageGetAccessToken } from '@/utilities'
import { errorNotify, errorNetworkNotify } from '@/utilities/helpers/errors'
import { tokenInstance } from './networkManager'
import { queryClient } from '@/main'
import { TGetMeResponseContent } from '@/models'

export interface IErrorResponse {
	statusCode: number
	message: string
	error: string
	meta: {
		[key: string]: string
	}
}
export interface ICustomError<D = unknown> extends InternalAxiosRequestConfig<D> {
	_retry?: boolean
	_queryRetry?: boolean
}

class AxiosWrapper {
	private readonly axiosInstance: AxiosInstance

	constructor(baseURL: string | undefined) {
		this.axiosInstance = axios.create({
			baseURL,
			timeout: 60000
		})
		this.onRequest = this.onRequest.bind(this)
		this.onRequestError = this.onRequestError.bind(this)
		this.setupInterceptors()
	}

	private setupInterceptors() {
		this.axiosInstance.interceptors.request.use(this.onRequest, this.onRequestError)
		this.axiosInstance.interceptors.response.use(
			async (response: AxiosResponse) => {
				// Note: Logout and refresh are handled by network mangager
				// Do not need to do anything here
				const url = response.config.url
				if (url?.includes('logout') || url?.includes('refresh')) {
					postMessageGetAccessToken()
				}
				return response
			},
			async (error: AxiosError<IErrorResponse>) => {
				const status = error.response?.status
				if (status && status === API_STATUS_CODE.UNAUTHORIZED && error.config) {
					const originalRequest = error.config
					const expiredBearerToken = originalRequest.headers.Authorization?.toString()
					if (expiredBearerToken) {
						const [expiredToken] = expiredBearerToken.toString().split(' ').slice(-1)
						const accessToken = await tokenInstance.getAccessToken(expiredToken)
						if (accessToken) {
							originalRequest.headers['authorization'] = `Bearer ${accessToken}`
							return await this.axiosInstance(originalRequest)
						}
					}
				} else if (status) {
					if (error.code !== 'ERR_NETWORK') {
						setTimeout(() => {
							const originalRequest = error.config as ICustomError
							if (!originalRequest._queryRetry) {
								errorNotify(status)
							}
						}, 500)
					} else {
						errorNetworkNotify()
					}
				}
				return Promise.reject(error)
			}
		)
	}

	private async onRequest(config: InternalAxiosRequestConfig): Promise<InternalAxiosRequestConfig> {
		if (config?.url) {
			config.withCredentials = config.url?.includes(AUTH)
			const accessToken = await tokenInstance.getAccessToken()
			const user = queryClient.getQueryData<TGetMeResponseContent>(['me'])
			const userUuidEnv = tokenInstance.getCurrentUserUuid()
			if (user?.uuid && userUuidEnv && user?.uuid !== userUuidEnv) {
				//TODO: Should show toast
				console.error('Current User different Pervious User')
			}

			if (config.data instanceof FormData) {
				config.headers['Content-Type'] = 'multipart/form-data'
			} else if (!config.headers['Content-Type']) {
				config.headers['Content-Type'] = 'application/json'
			}

			if (accessToken && config.headers) {
				config.headers['Authorization'] = 'Bearer ' + accessToken
			}
		}

		return config
	}

	private onRequestError(error: AxiosError): Promise<AxiosError> {
		return Promise.reject(error)
	}

	public getAxiosInstance(): AxiosInstance {
		return this.axiosInstance
	}
}

export default AxiosWrapper
