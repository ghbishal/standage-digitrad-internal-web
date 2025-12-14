import StatusBadge from './StatusBadge'
import { useTranslation } from 'react-i18next'
import { TGetArticleByIdResponseContent } from '@/models'
import { Button } from '@standage-jp/digitrad-ui/Control/Buttons/Button'
import dayjs from 'dayjs'
import Spinner from '@standage-jp/digitrad-ui/Atoms/Spinner'

const FormRightTopContent = ({
	isEditing,
	articleDetail,
	onCancel,
	onSubmit,
	isSubmitting
}: {
	isEditing: boolean
	articleDetail?: TGetArticleByIdResponseContent
	onCancel: () => void
	onSubmit: (draft: boolean) => void
	isSubmitting?: boolean
}) => {
	const { t } = useTranslation()
	return (
		<section className='tw-space-y-2 tw-rounded-md tw-bg-negative-strong tw-p-4'>
			{isEditing && articleDetail && (
				<>
					<div className='tw-flex tw-items-center tw-justify-end tw-gap-2'>
						<p className='tw-text-base'>
							<b>{t('article.common.article_id')}</b> {articleDetail.article.sid}
						</p>
						<StatusBadge isDraft={articleDetail.draft} />
					</div>
					<div className='tw-flex tw-items-center tw-justify-end tw-gap-2'>
						<div className='tw-flex tw-gap-2'>
							<p className='tw-text-base'>
								<b>{t('common.created_date')}: </b>
								{dayjs(articleDetail.createdAt).format('YYYY/MM/DD')}
							</p>
							{articleDetail.updatedAt && (
								<p className='tw-text-base'>
									<b>{t('common.last_updated_date')}: </b>
									{dayjs(articleDetail.updatedAt).format('YYYY/MM/DD')}
								</p>
							)}
						</div>
					</div>
				</>
			)}
			<div className='tw-flex tw-justify-end tw-gap-2'>
				<Button
					size='lg'
					color='primary'
					className='tw-text-primary-base'
					outline
					data-testid='cancelBtn'
					onClick={onCancel}
					type='button'
				>
					{t('article.common.btn_cancel')}
				</Button>
				{isSubmitting ? (
					<div className='tw-flex tw-w-[200px] tw-items-center tw-justify-center'>
						<Spinner size='md' className='tw-border-r-[transparent]' />
					</div>
				) : (
					<>
						<Button size='lg' color='warning' type='button' onClick={() => onSubmit(true)} isLoading={isSubmitting}>
							{!articleDetail ? t('article.common.btn_save_draft') : t('article.common.btn_draft')}
						</Button>
						<Button size='lg' color='primary' type='button' onClick={() => onSubmit(false)} isLoading={isSubmitting}>
							{t('article.common.btn_release')}
						</Button>
					</>
				)}
			</div>
		</section>
	)
}

export default FormRightTopContent
