import { AxiosError, InternalAxiosRequestConfig } from 'axios'

export interface ICustomError<D = unknown> extends InternalAxiosRequestConfig<D> {
	_queryRetry?: boolean
}

const queryRetry = (failureCount: number, error: AxiosError): boolean => {
	const originalRequest = error.config as ICustomError

	// Retry up to 3 times for 5xx errors
	if (error.response && error.response.status >= 502 && error.response.status <= 504 && failureCount < 3) {
		originalRequest._queryRetry = true
		return true
	}

	originalRequest._queryRetry = false

	return false
}

export default queryRetry
