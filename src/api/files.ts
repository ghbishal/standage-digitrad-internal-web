import { TGetDownloadFileURLResponseContent } from '@/models'
import queryRetry from '@/configs/queryRetry'
import Restful from '@/configs/restful'
import { useMutation } from '@tanstack/react-query'
import { ExternalClientPathsMap } from '@/configs/networkManager'

const { REACT_APP_FILE_BACKEND_URL } = import.meta.env

export const filesPaths = Object.freeze({
	getFileUrl: '/v1/files/{fileSid}/authorize-download'
}) satisfies Record<string, keyof ExternalClientPathsMap['file']>

class Files extends Restful {
	public getFileUrl(fileSid: string) {
		return super.postRequest<TGetDownloadFileURLResponseContent>(
			{},
			{
				path: filesPaths.getFileUrl.replace('{fileSid}', `${fileSid}`)
			}
		)
	}
}

export const fileApi = new Files(REACT_APP_FILE_BACKEND_URL)

export const useGetFileUrl = () => {
	return useMutation({
		mutationFn: (fileSid: string) => fileApi.getFileUrl(fileSid),
		retry: queryRetry
	})
}
