import React from 'react'
import { useCurrentUser } from '@/api'
import DropDownWrapper from '@standage-jp/digitrad-ui/Atoms/DropdownWrapper'
import { getLastExportEvent, useStartExport } from '@/api/export'
import { EVENT_DOWNLOAD_TYPE_IDS } from '@/utilities/constants/export'
import { toast } from '@standage-jp/digitrad-ui/Molecules/Notification'
import { ChevronDown } from 'react-feather'
import { PortalUserRoleTypesEnum } from '@/acl/aclConfig'
import { checkTypePermission } from '@/acl/usePermission'

interface ExportCsvProps {
	topic: string
	filters?: object
	validate?: (filters: object) => { isError: boolean; message?: string }
}

const ExportCsvAction = ({ topic, filters, validate }: ExportCsvProps) => {
	const { data: currentUser } = useCurrentUser()
	const { mutateAsync: mutateAsyncStartExport, isPending: isPendingStartExport } = useStartExport()

	const [isLoading, setIsLoading] = React.useState(false)
	const loadingTimeoutRef = React.useRef<NodeJS.Timeout | null>(null)

	React.useEffect(() => {
		return () => {
			if (loadingTimeoutRef.current) {
				clearTimeout(loadingTimeoutRef.current)
			}
		}
	}, [])

	const onDownloadCsv = async () => {
		const { isError, message } = (await validate?.(filters || {})) || { isError: false, message: '' }
		if (isError) {
			return toast.error({
				title: 'Error',
				content: message || 'An error occurred while preparing the export. Please check your filters and try again.'
			})
		}

		if (!currentUser || !currentUser.channelId) {
			setIsLoading(false)
			return
		}

		setIsLoading(true)
		try {
			const { events } = await getLastExportEvent(Number(currentUser.channelId), topic)
			if (events.length && events[0].eventTypeId === EVENT_DOWNLOAD_TYPE_IDS.EXPORT_STARTED) {
				return toast.warning({
					title: 'Export',
					content: 'An export is already in progress. Please wait until it is completed before starting a new export.'
				})
			}

			await mutateAsyncStartExport({
				channelId: currentUser.channelId,
				topic,
				filters,
				link: window.location.href
			})
		} finally {
			if (loadingTimeoutRef.current) {
				clearTimeout(loadingTimeoutRef.current)
			}
			loadingTimeoutRef.current = setTimeout(() => setIsLoading(false), 3000)
		}
	}

	return (
		<DropDownWrapper
			onEmit={data => {
				if (data.value === 'download' && !data.disabled) {
					onDownloadCsv()
				}
			}}
			options={[
				{
					label: 'CSV Download',
					name: 'download',
					value: 'download',
					disabled: isPendingStartExport || isLoading
				}
			]}
		>
			<span className='tw-flex tw-flex-row tw-items-center tw-gap-[3px] tw-text-primary-strong2'>
				Other <ChevronDown size={14} />
			</span>
		</DropDownWrapper>
	)
}

export const ExportCsv = ({ topic, filters }: ExportCsvProps) => {
	const isAdmin = checkTypePermission(PortalUserRoleTypesEnum.ADMIN)

	if (!isAdmin) {
		return null
	}

	return <ExportCsvAction topic={topic} filters={filters} />
}
