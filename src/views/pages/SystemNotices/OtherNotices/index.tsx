import { useCreateNotice, useDeleteNotice, useEditNotice, useGetOtherNotices } from '@/api/systemNotice'
import { tokenInstance } from '@/configs/networkManager'
import { TCreateNoticeRequestContent } from '@/models/systemNotice'
import { Button } from '@standage-jp/digitrad-ui/Control/Buttons/Button'
import Dialog from '@standage-jp/digitrad-ui/Atoms/Dialog'
import TableBody from '@standage-jp/digitrad-ui/Molecules/TableBody'
import TableHeader from '@standage-jp/digitrad-ui/Molecules/TableHeader'
import TableWrapper from '@standage-jp/digitrad-ui/Molecules/TableWrapper'
import { useMemo, useState } from 'react'
import { HelpCircle, Loader, PlusCircle, RefreshCw } from 'react-feather'
import { SubmitHandler } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { CreateNoticeForm, CreateNoticeFormValues } from './components/CreateNoticeForm'
import { TOPIC_TO_TEXT_MAP } from './constants'
import { useNoticeTable } from './hooks/useNoticeTable'

const OtherNoticesPage = () => {
	const { t } = useTranslation()
	const [isOpenFormModal, setIsOpenFormModal] = useState(false)
	const [selectedId, setSelectedId] = useState<number | null>(null)

	const {
		data: otherNotices,
		isLoading,
		hasNextPage,
		refetch,
		isFetchingNextPage,
		fetchNextPage
	} = useGetOtherNotices()

	const { mutateAsync: createNotice } = useCreateNotice()
	const { mutateAsync: editNotice } = useEditNotice()
	const { mutateAsync: deleteNotice, isPending: isDeleting } = useDeleteNotice()

	const handleOnDeleteNotice = async (eventId: number) => {
		await deleteNotice({ eventId })
		await refetch()
	}

	const { data, headers, dataComps, list } = useNoticeTable(otherNotices, {
		onDelete: handleOnDeleteNotice
	})

	const initialValues = useMemo(() => {
		const item = list.find(item => item.id === selectedId)
		if (!item) return undefined
		return {
			topic: item.topic ? { value: item.topic, label: t(TOPIC_TO_TEXT_MAP[item.topic]) } : undefined,
			message: item.message ?? '',
			priority: item.priority ? { value: item.priority, label: item.priority } : undefined
		}
	}, [list, selectedId, t])

	const handleOnCloseCreateModal = () => {
		setIsOpenFormModal(false)
		setSelectedId(null)
	}

	const handleOnSubmitNotice: SubmitHandler<CreateNoticeFormValues> = async values => {
		if (selectedId) {
			await editNotice({
				eventId: selectedId,
				message: values.message
			})
			await refetch()
			handleOnCloseCreateModal()
			return
		}

		await createNotice({
			topic: values.topic.value as TCreateNoticeRequestContent['topic'],
			message: values.message,
			priority: values.priority.value as TCreateNoticeRequestContent['priority']
		})
		await refetch()
		handleOnCloseCreateModal()
	}

	const handleOnSelectRow = (index: number) => {
		const item = list[index]
		const { $by } = item.extra ?? {}
		const { _pk } = $by as { _pk: string }
		if (_pk === tokenInstance.getCurrentUserUuid()) {
			setIsOpenFormModal(true)
			setSelectedId(item.id)
		}
	}

	return (
		<div className='tw-flex tw-flex-col tw-overflow-hidden tw-rounded-md tw-bg-negative-strong tw-shadow-card'>
			<section className='tw-px-6 tw-py-3'>
				<h3 className='tw-text-h3 tw-text-primary-strong2'>{t('layout.main.sidebar.sub_menu.other_notices')}</h3>
				<div className='tw-mt-2 tw-flex tw-items-center tw-justify-end'>
					<Button
						className='tw-flex tw-items-center tw-gap-1 tw-px-6 tw-py-1.5'
						onClick={() => setIsOpenFormModal(true)}
					>
						<span>{t('system_notices.new_notice')}</span>
						<PlusCircle size={12} />
					</Button>
				</div>
			</section>
			<TableWrapper>
				<TableHeader headers={headers} />
				<TableBody
					data={data}
					dataComps={dataComps}
					headers={headers}
					isHighlighHoverRow
					isLoading={isLoading || isDeleting}
					onClickRow={handleOnSelectRow}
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
			<Dialog isOpen={isOpenFormModal} className='tw-flex' w={584}>
				<CreateNoticeForm
					initialValues={initialValues}
					onSubmit={handleOnSubmitNotice}
					onCancel={handleOnCloseCreateModal}
				/>
			</Dialog>
		</div>
	)
}

export default OtherNoticesPage
