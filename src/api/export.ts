import { ExternalClientPathsMap } from '@/configs/networkManager'
import Restful from '@/configs/restful'
import { ExportEventResponse, getExportDefaultQuery, startExportDefaultPayload } from '@/utilities/constants/export'
import { useMutation } from '@tanstack/react-query'

const { REACT_APP_EVENT_BACKEND_URL } = import.meta.env

const eventApi = new Restful(REACT_APP_EVENT_BACKEND_URL)

const eventPaths = Object.freeze({
	createGetEvent: '/v1/channels/{channelId}/events'
}) satisfies Record<string, keyof ExternalClientPathsMap['event']>

export const getLastExportEvent = (channelId: number | null, topic: string) =>
	eventApi.getRequest<ExportEventResponse>(
		{
			...getExportDefaultQuery,
			topic
		},
		{
			path: eventPaths.createGetEvent.replace('{channelId}', String(channelId))
		}
	)

export const useStartExport = () =>
	useMutation({
		mutationFn: (request: { channelId: number; topic: string; cols?: string[]; filters?: object; link?: string }) =>
			eventApi.postRequest(
				{
					...startExportDefaultPayload,
					topic: request.topic,
					extra: {
						cols: request.cols || null,
						plannedExpiry: '1',
						filters: request.filters || {},
						...(request.link ? { link: request.link } : {})
					}
				},
				{
					path: eventPaths.createGetEvent.replace('{channelId}', request.channelId.toString())
				}
			)
	})
