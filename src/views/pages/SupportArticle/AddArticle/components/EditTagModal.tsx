import { Button } from '@standage-jp/digitrad-ui/Control/Buttons/Button'
import Dialog from '@standage-jp/digitrad-ui/Atoms/Dialog'
import { FC, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SubmitHandler, useForm } from 'react-hook-form'
import { useGetLanguages, useGetTagById, useGetTags } from '@/api'
import { Language } from '@/utilities/constants'
import { yupResolver } from '@hookform/resolvers/yup'
import { schemaEditTag, UpdateTagFormValues } from '../schema'
import { InputField } from '@/views/common/components/Fields'
import { useDebounce } from '@/utilities'
import Spinner from '@standage-jp/digitrad-ui/Atoms/Spinner'
import classNames from 'classnames'

interface EditTagModalProps {
	tagId: number | null
	onClose: () => void
	onSubmit: SubmitHandler<UpdateTagFormValues>
}

const EditTagModal: FC<EditTagModalProps> = ({ tagId, onClose, onSubmit }) => {
	const { t } = useTranslation()
	const { data: getLanguages = [] } = useGetLanguages()

	const isOpen = tagId !== null
	const [searchInput, setSearchInput] = useState('')

	const {
		handleSubmit,
		control,
		reset,
		formState: { isValid },
		watch,
		setError
	} = useForm<UpdateTagFormValues>({
		defaultValues: {
			name: '',
			description: '',
			translations: []
		},
		resolver: yupResolver(schemaEditTag),
		mode: 'onChange'
	})

	const { data: tagDetail, isLoading: isLoadingDetail } = useGetTagById(tagId as number, {
		enabled: isOpen
	})

	const { data: duplicatedTags } = useGetTags(
		{
			namePartial: searchInput
		},
		{ enabled: isOpen }
	)
	const isDuplicatedTag = useMemo(() => {
		if (!duplicatedTags) return false
		return (
			searchInput !== tagDetail?.name &&
			duplicatedTags.pages.flatMap(page => page.rows).some(row => row.name === searchInput)
		)
	}, [duplicatedTags, searchInput, tagDetail])

	useEffect(() => {
		if (isDuplicatedTag) {
			setError('name', {
				type: 'duplicate',
				message: t('article.edit_tag.validation.name.duplicate')
			})
		}
	}, [isDuplicatedTag, setError, t])

	const watchName = watch('name')
	const handleSearchInputChange = useDebounce((value: string) => {
		setSearchInput(value)
	}, 500)
	useEffect(() => {
		handleSearchInputChange(watchName)
	}, [handleSearchInputChange, watchName])

	const watchTranslations = watch('translations')

	useEffect(() => {
		if (isOpen && tagDetail) {
			reset({
				name: tagDetail.name ?? '',
				description: tagDetail.description ?? '',
				translations: getLanguages
					.filter(language => language.id !== Language.EN)
					.map(language => {
						const translation = tagDetail.translations?.find(t => t.languageId === language.id)
						return {
							languageId: language.id,
							name: translation?.name ?? '',
							description: translation?.description ?? ''
						}
					})
			})
		}
	}, [isOpen, tagDetail, reset, getLanguages])

	return (
		<Dialog isOpen={isOpen} toggle={open => !open && onClose()} w={600}>
			<div className='tw-relative tw-p-6'>
				<div
					className={classNames(
						'tw-absolute tw-left-0 tw-top-0 tw-z-30 tw-flex tw-size-full tw-items-center tw-justify-center tw-bg-white',
						// Animated
						'tw-transition-all tw-duration-400',
						{
							'tw-pointer-events-auto tw-z-50 tw-opacity-100': isLoadingDetail,
							'tw-pointer-events-none tw-z-0 tw-opacity-0': !isLoadingDetail
						}
					)}
				>
					<Spinner type='loader' />
				</div>
				<form onSubmit={handleSubmit(onSubmit)} className='tw-w-full'>
					<div className='tw-flex tw-flex-col tw-justify-center'>
						<InputField
							name='name'
							control={control}
							placeholder={t('article.edit_tag.form.name.placeholder')}
							label={t('article.edit_tag.name')}
						/>
						<InputField
							name='description'
							control={control}
							placeholder={t('article.edit_tag.form.description.placeholder')}
							label={t('article.edit_tag.description')}
						/>
					</div>

					<table className='tw-mt-4 tw-w-full'>
						<thead>
							<tr className='tw-bg-secondary-base tw-bg-opacity-10 tw-text-sm tw-font-normal tw-text-positive-strong'>
								<th className='tw-p-2 tw-text-left tw-font-normal'>{t('article.edit_tag.form.header.language')}</th>
								<th className='tw-p-2 tw-text-left tw-font-normal'>{t('article.edit_tag.form.header.name')}</th>
								<th className='tw-p-2 tw-text-left tw-font-normal'>{t('article.edit_tag.form.header.description')}</th>
							</tr>
						</thead>
						<tbody>
							{watchTranslations?.map((translation, index) => {
								const langData = getLanguages.find(l => l.id === translation.languageId)

								return (
									<tr key={translation.languageId}>
										<td className='tw-p-2 tw-font-normal tw-text-positive-normal'>{langData?.iso}</td>
										<td className='tw-p-2'>
											<InputField
												name={`translations.${index}.name`}
												control={control}
												placeholder={t('article.edit_tag.form.name.placeholder')}
											/>
										</td>
										<td className='tw-p-2'>
											<InputField
												name={`translations.${index}.description`}
												control={control}
												placeholder={t('article.edit_tag.form.description.placeholder')}
											/>
										</td>
									</tr>
								)
							})}
						</tbody>
					</table>

					<div className='tw-mt-4 tw-flex tw-justify-center tw-gap-4'>
						<Button type='button' onClick={onClose} color='secondary'>
							{t('article.common.btn_cancel')}
						</Button>
						<Button type='submit' color='primary' disabled={!isValid || isDuplicatedTag}>
							{t('article.common.btn_save')}
						</Button>
					</div>
				</form>
			</div>
		</Dialog>
	)
}

export default EditTagModal
