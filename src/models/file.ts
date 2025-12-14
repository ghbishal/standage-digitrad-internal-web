import { filesPaths } from '@/api/files'
import { ExternalClientPathsMap } from '@/configs/networkManager'
import { TApiResponseContent } from '@standage-jp/digitrad-ui/apiSdk'

export interface ITempFile {
	sid: string
	name: string
	size: number
	mime: string
}

export type TGetDownloadFileURLResponseContent = TApiResponseContent<
	ExternalClientPathsMap['file'],
	typeof filesPaths.getFileUrl,
	'post'
>
