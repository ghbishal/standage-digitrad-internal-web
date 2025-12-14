import TableWrapper from '@standage-jp/digitrad-ui/Molecules/TableWrapper'
import TableHeader from '@standage-jp/digitrad-ui/Molecules/TableHeader'
import TableBody from '@standage-jp/digitrad-ui/Molecules/TableBody'
import { useTranslation } from 'react-i18next'
import { useMaintenanceTable } from './hooks/useMaintenanceTable'
import { Button } from '@standage-jp/digitrad-ui/Control/Buttons/Button'
import { HelpCircle, Loader, PlusCircle, RefreshCw } from 'react-feather'
import Dialog from '@standage-jp/digitrad-ui/Atoms/Dialog'
import { useState } from 'react'
import {
	CreateUpcomingMaintenanceForm,
	CreateUpcomingMaintenanceFormValues
} from './components/CreateUpcomingMaintenanceForm'
import { SubmitHandler } from 'react-hook-form'
import {
	useCreateUpcomingMaintenance,
	useEndMaintenance,
	useGetMaintenances,
	useStartMaintenance
} from '@/api/systemNotice'
import dayjs from 'dayjs'

const MaintenancePage = () => {
	const { t } = useTranslation()
	const [isOpenCreate, setIsOpenCreate] = useState(false)

	const {
		data: maintenances,
		isLoading,
		hasNextPage,
		isFetchingNextPage,
		fetchNextPage,
		refetch
	} = useGetMaintenances()
	const { mutateAsync: createUpcomingMaintenance } = useCreateUpcomingMaintenance()
	const { mutateAsync: startMaintenance } = useStartMaintenance()
	const { mutateAsync: endMaintenance } = useEndMaintenance()

	const { data, headers, dataComps } = useMaintenanceTable(maintenances)

	const handleOnCloseCreateModal = () => {
		setIsOpenCreate(false)
	}

	const handleOnCreateMaintenance: SubmitHandler<CreateUpcomingMaintenanceFormValues> = async values => {
		switch (values.eventTypeId.value) {
			case 28: {
				await createUpcomingMaintenance({
					duration: Number(values.duration),
					startTime: dayjs(values.startDate).toISOString()
				})
				break
			}
			case 29: {
				await startMaintenance({
					duration: Number(values.duration)
				})
				break
			}
			default: {
				await endMaintenance()
			}
		}
		await refetch()
		setIsOpenCreate(false)
	}

	return (
		<div className='tw-flex tw-flex-col tw-overflow-hidden tw-rounded-md tw-bg-negative-strong tw-shadow-card'>
			<div className='tw-flex tw-items-center tw-justify-between tw-px-6 tw-py-3'>
				<h3 className='tw-text-h3 tw-text-primary-strong2'>{t('layout.main.sidebar.sub_menu.maintenance')}</h3>
				<Button className='tw-flex tw-items-center tw-gap-1 tw-px-6 tw-py-1.5' onClick={() => setIsOpenCreate(true)}>
					<span>{t('system_notices.schedule_maintenance')}</span>
					<PlusCircle size={12} />
				</Button>
			</div>
			<TableWrapper>
				<TableHeader headers={headers} />
				<TableBody
					data={data}
					dataComps={dataComps}
					headers={headers}
					isHighlighHoverRow
					isLoading={isLoading}
					isInfiniteFetching={isFetchingNextPage}
				>
					<tr>
						<td colSpan={headers.length + 2}>
							<div className='tw-flex tw-h-[260px] tw-flex-col tw-items-center tw-justify-center tw-gap-[10px] tw-text-center'>
								<HelpCircle size={48} color={'#0d17264d'} />
								<span>{t('common.search.no_result')}</span>
								<small>{t('common.search.try_adjusting')}</small>
							</div>
						</td>
					</tr>
				</TableBody>
			</TableWrapper>
			{!isLoading && hasNextPage && (
				<div className='tw-flex tw-justify-center tw-py-4'>
					<Button
						color='secondary'
						outline
						isLoading={isFetchingNextPage}
						loadingText={t('common.loading_more')}
						className='tw-flex tw-items-center'
						spinner={<Loader size={14} className={`tw-animate-spin`} />}
						onClick={fetchNextPage}
					>
						<RefreshCw size={14} className='tw-mr-2' />
						{t('common.load_more')}
					</Button>
				</div>
			)}
			<Dialog isOpen={isOpenCreate} w={384}>
				<CreateUpcomingMaintenanceForm onCancel={handleOnCloseCreateModal} onSubmit={handleOnCreateMaintenance} />
			</Dialog>
		</div>
	)
}

export default MaintenancePage
