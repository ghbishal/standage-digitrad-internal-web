import { AxiosRequestConfig, AxiosResponse } from 'axios'
import AxiosWrapper from './axiosClient'

interface IResfulOptions {
	path: string
	headers?: Record<string, string>
}

export interface IResfulRequestConfig {
	path: string
	method: string
}
export default class Restful {
	protected path = ''
	protected wrapper
	protected api

	constructor(baseURL: string | undefined) {
		this.wrapper = new AxiosWrapper(baseURL)
		this.api = this.wrapper.getAxiosInstance()
	}

	public getApi() {
		return this.api
	}

	public async getRequest<Type>(params = {}, options: IResfulOptions): Promise<Type> {
		const { path: url } = this.optionsParser(options)
		return this.handleRequest<Type>({
			url,
			method: 'GET',
			params
		})
	}

	public async postRequest<Type>(data = {}, options: IResfulOptions): Promise<Type> {
		const { path: url } = this.optionsParser(options)
		return this.handleRequest<Type>({
			url,
			method: 'POST',
			data,
			headers: {
				'Content-Type': 'application/json',
				...(options.headers ?? {})
			}
		})
	}

	public async putRequest<Type>(data = {}, options: IResfulOptions): Promise<Type> {
		const { path: url } = this.optionsParser(options)
		return this.handleRequest<Type>({
			url,
			method: 'PUT',
			data
		})
	}

	public async patchRequest<Type>(data = {}, options: IResfulOptions): Promise<Type> {
		const { path: url } = this.optionsParser(options)
		return this.handleRequest<Type>({
			url,
			method: 'PATCH',
			data
		})
	}

	public async deleteRequest<Type>(params = {}, options: IResfulOptions): Promise<Type> {
		const { path: url } = this.optionsParser(options)
		return this.handleRequest<Type>({
			url,
			method: 'DELETE',
			params
		})
	}

	protected onResponse<Type>(response: AxiosResponse): Type {
		return response.data as Type
	}

	private async handleRequest<Type>(config: AxiosRequestConfig): Promise<Type> {
		const response = this.onResponse<Type>(await this.api.request(config))
		return response
	}

	private optionsParser(options: IResfulOptions): IResfulOptions {
		if (!options.path) {
			options.path = this.path
		}

		return options
	}
}
