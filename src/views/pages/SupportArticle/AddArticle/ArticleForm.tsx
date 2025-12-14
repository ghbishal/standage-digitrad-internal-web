import { FC, useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Language } from '@/utilities'
import { SubmitHandler, useForm, useFormContext, useWatch } from 'react-hook-form'
import { X, FileText } from 'react-feather'
import { AddArticleFormValues, tagSchema, UpdateTagFormValues } from './schema'
import { InputField } from '@/views/common/components/Fields'
import {
	useCreateTag,
	useGetArticleById,
	useGetArticleSupportedLanguages,
	useUpdateTag,
	useGetArticleWithAssociatedTags,
	useCurrentUser,
	useGetFileUrl
} from '@/api'
import classNames from 'classnames'
import { ISelectValue } from '@standage-jp/digitrad-ui'
import SelectedTag from './components/SelectedTag'
import { ValidationError } from 'yup'
import EditTagModal from './components/EditTagModal'
import { ConfirmTagModal } from './components/ConfirmTagModal'
import { useNavigate } from 'react-router-dom'
import { PATH } from '@/router/path'
import TagSettingFields from './components/TagSettingFields'
import FormRightTopContent from './components/FormRightTopContent'
import { useGetLanguages, useMakeFilesPermanent } from '@/api/supportDef'
import { TGetTagByIdResponseContent, TRefFile, TTag, TTagTranslation, TTagTranslations } from '@/models'
import {
	FileCategoryUploadForm,
	FileCategoryUploadFormValues,
	useFileCategoryUploadSchema
} from '@standage-jp/digitrad-ui/Form/Templates/FileCategoryUploadForm'
import { yupResolver } from '@hookform/resolvers/yup'
import Dialog from '@standage-jp/digitrad-ui/Atoms/Dialog'
import { useUploadFiles } from '@standage-jp/digitrad-ui/providers/FileServiceProvider'
import { ScrollArea, ScrollBar } from '@standage-jp/digitrad-ui/shadcnUI/scroll-area'
import { TGetLanguage } from '@/models/support'
import { RichTextField } from '@standage-jp/digitrad-ui/Form/Molecules/RichTextField'

interface ArticleFormProps {
	articleSid?: string
	langId?: number
	onSubmit: SubmitHandler<AddArticleFormValues>
	onCancel: () => void
	isLoading?: boolean
	className?: string
	isEditing?: boolean
}

/**
 * Overall layout for article form for both add/edit
 */
const ArticleForm: FC<ArticleFormProps> = ({
	onSubmit,
	onCancel,
	articleSid = '',
	langId,
	isLoading,
	className,
	isEditing = false
}) => {
	/**
	 * Must be used within a FormProvider with a useForm call
	 */
	const {
		control,
		setError,
		setValue,
		getValues,
		reset,
		trigger,
		watch,
		formState: { isSubmitting }
	} = useFormContext<AddArticleFormValues>()
	const { data: currentUser } = useCurrentUser()

	const { t } = useTranslation()
	const navigate = useNavigate()
	const [openedTagId, setOpenedTagId] = useState<number | null>(null)
	const [fileUploads, setFileUploads] = useState<TRefFile[]>([])

	const [uploadOpen, setUploadOpen] = useState(false)

	const topic = useMemo(
		() => `sup/orgs/${currentUser?.company?.sid ?? '_unknown_'}/files/public`,
		[currentUser?.company?.sid]
	)

	const { signUrlToUpload } = useUploadFiles()
	const { mutateAsync: makeFilesPermanent } = useMakeFilesPermanent()

	const [confirmLanguage, setConfirmLanguage] = useState<{
		type: 'add' | 'switch'
		langId: number
		title: string
	} | null>(null)

	// store previous lang selection so we can restore it when the user cancels the confirm modal
	const [prevLangSelection, setPrevLangSelection] = useState<{ value: number; label: string } | undefined>(undefined)

	const { data: languages } = useGetLanguages()

	const { data: supportedLanguages } = useGetArticleSupportedLanguages(articleSid, {
		enabled: !!articleSid
	})

	const { mutateAsync: createTag, isPending: isCreatingTag } = useCreateTag()
	const { mutateAsync: updateTag, isPending: isUpdatingTag } = useUpdateTag()
	const { data: articleDetail } = useGetArticleById(
		{ articleSid, langId: langId ?? 0 },
		{
			enabled: isEditing && !!langId && !!articleSid
		}
	)
	const { mutateAsync: getFileUrl } = useGetFileUrl()
	/**
	 * When adding a localized article, retrieve the article data that includes the tag information associated with the articleId.
	 */
	const { data: articleWithAssociatedTagsData } = useGetArticleWithAssociatedTags(
		{ langId: langId as number },
		{ id: articleSid as string },
		{ enabled: !!articleSid && !!langId && !isEditing }
	)

	const watchLang = useWatch({
		name: 'langId',
		control
	})

	/**
	 * Check if the translation is available for the selected language
	 * true: If there are tags translated in the selected language.
	 */
	const checkTranslationAvailable = useCallback(
		(translations?: TTagTranslations, translationAvailable?: boolean) => {
			const formLang = watchLang?.value

			if (translationAvailable === false && formLang !== Language.EN) {
				return false
			}

			if (formLang === Language.EN || !translations || formLang === undefined) {
				return true
			}

			return translations.some((translation: TTagTranslation) => translation.languageId === formLang)
		},
		[watchLang]
	)

	const updateTagComponent = useCallback((tag: TGetTagByIdResponseContent) => {
		return {
			value: tag.id,
			label: tag.name,
			translations: tag.translations,
			translationAvailable: tag.translationAvailable,
			component: (
				<SelectedTag
					key={tag.id}
					label={tag.name}
					translationAvailable={tag.translationAvailable}
					onClick={() => setOpenedTagId(tag.id)}
				/>
			)
		}
	}, [])

	useEffect(() => {
		const currentTags = getValues('tags')
		if (currentTags.length) {
			const updatedTags = currentTags.map(tag => {
				const { translations, translationAvailable } = tag as {
					translations?: TTagTranslations
					translationAvailable?: boolean
				}
				const isTranslationAvailable = checkTranslationAvailable(translations, translationAvailable)
				return {
					...tag,
					translations,
					translationAvailable: isTranslationAvailable,
					component: (
						<SelectedTag
							key={tag.value}
							label={tag.label}
							translationAvailable={isTranslationAvailable}
							onClick={() => setOpenedTagId(tag.value)}
						/>
					)
				}
			})
			setValue('tags', updatedTags, { shouldValidate: true })
		}
	}, [checkTranslationAvailable, getValues, setValue, setOpenedTagId])

	useEffect(() => {
		if (articleDetail?.refFiles) {
			setFileUploads([...articleDetail.refFiles])
		} else {
			setFileUploads([])
		}
	}, [articleDetail])

	useEffect(() => {
		if (isEditing && articleDetail) {
			const langData = languages?.find((lang: TGetLanguage) => lang.id === langId)
			reset({
				title: articleDetail.title,
				content: articleDetail.content,
				langId: langData ? { label: langData.iso, value: langData.id } : undefined,
				tags: articleDetail.tags.map((tag: TTag) => updateTagComponent(tag)),
				draft: false
			})
		}
	}, [articleSid, articleDetail, isEditing, langId, languages, reset, updateTagComponent])

	useEffect(() => {
		if (!isEditing && articleSid && langId && articleWithAssociatedTagsData) {
			const langData = languages?.find((lang: TGetLanguage) => lang.id === langId)
			const tagData = articleWithAssociatedTagsData.tags
				? articleWithAssociatedTagsData.tags.map(updateTagComponent)
				: []
			reset({
				title: '',
				content: '',
				langId: langData ? { label: langData.iso, value: langData.id } : undefined,
				tags: tagData,
				draft: false
			})
		}
	}, [articleSid, isEditing, langId, languages, updateTagComponent, reset, articleWithAssociatedTagsData])

	const handleNewTag = useCallback(
		async (value: string | number) => {
			try {
				await tagSchema.validate(value)
				const response = await createTag({ name: value.toString() })
				const currentTags = getValues('tags')
				const isTranslationAvailable = checkTranslationAvailable(response.translations)
				const newTag = {
					value: response.id,
					label: response.name,
					translations: response.translations,
					translationAvailable: isTranslationAvailable,
					component: (
						<SelectedTag
							key={response.id}
							label={response.name}
							translationAvailable={isTranslationAvailable}
							onClick={() => setOpenedTagId(response.id)}
						/>
					)
				}
				setValue('tags', [...currentTags, newTag], { shouldValidate: true })
			} catch (error) {
				if (error instanceof ValidationError) {
					setError('tags', { message: error.message })
				}
			}
		},
		[createTag, getValues, setError, setValue, checkTranslationAvailable]
	)

	const handleUpdateTag: SubmitHandler<UpdateTagFormValues> = useCallback(
		async values => {
			if (!openedTagId) return
			// Filter and map to eliminate unnecessary translations
			const filteredTranslations = (values.translations || []).filter(
				translation => !!translation.name || !!translation.description
			)

			const updatedTag = await updateTag({
				...values,
				description: values.description ?? null,
				tagId: openedTagId,
				translations: filteredTranslations as TTagTranslations
			})
			const currentTags = getValues('tags')
			const isTranslationAvailable = checkTranslationAvailable(updatedTag.translations)

			setValue(
				'tags',
				currentTags.map(tag =>
					tag.value === updatedTag.id
						? {
								label: updatedTag.name,
								value: updatedTag.id,
								translations: updatedTag.translations,
								translationAvailable: isTranslationAvailable,
								component: (
									<SelectedTag
										label={updatedTag.name}
										translationAvailable={isTranslationAvailable}
										onClick={() => setOpenedTagId(updatedTag.id)}
									/>
								)
							}
						: tag
				),
				{ shouldValidate: true }
			)
			setOpenedTagId(null)
		},
		[getValues, openedTagId, setValue, updateTag, checkTranslationAvailable]
	)

	const handleSelectTags = useCallback(
		async (options?: ISelectValue) => {
			if (Array.isArray(options)) {
				const selectedTags = options.map(option => {
					const { translations } = option as { translations?: TTagTranslations }
					const { translationAvailable } = option as { translationAvailable?: boolean }
					const value = Number(option.value)
					const isTranslationAvailable = checkTranslationAvailable(translations, translationAvailable)
					return {
						value,
						label: option.label,
						translations,
						translationAvailable: isTranslationAvailable,
						component: (
							<SelectedTag
								key={value}
								label={option.label}
								translationAvailable={isTranslationAvailable}
								onClick={() => setOpenedTagId(value)}
							/>
						)
					}
				})
				setValue('tags', selectedTags, { shouldValidate: true })
			}
		},
		[setValue, checkTranslationAvailable]
	)

	const handleSelectLanguage = useCallback(
		async (option?: ISelectValue) => {
			const currentLangId = getValues('langId')
			const currentTags = getValues('tags')
			if (!option || Array.isArray(option) || option.value === langId) return

			const langIdNumber = Number(option.value)
			const optionLabel = String(option.label ?? '')

			// If we're creating a new article (no articleSid), just set the form value
			if (!articleSid) {
				setValue('langId', { value: langIdNumber, label: optionLabel }, { shouldValidate: true })
				if (currentTags?.length) await trigger('tags')
				return
			}

			// For existing articles, preserve the current lang selection in the form until user confirms
			setValue('langId', currentLangId)

			// Check if the selected language already has an article
			if (!languages) return

			const existArticle = supportedLanguages?.includes(langIdNumber)
			const prevSelection = langId
				? { value: langId, label: languages?.find(lang => lang.id === langId)?.iso ?? String(langId) }
				: undefined

			if (existArticle) {
				setPrevLangSelection(prevSelection)
				setConfirmLanguage({
					type: 'switch',
					langId: langIdNumber,
					title: t('article.change_language.switch_language', { language: optionLabel.toUpperCase() })
				})
			} else {
				setPrevLangSelection(prevSelection)
				setConfirmLanguage({
					type: 'add',
					langId: langIdNumber,
					title: t('article.change_language.add_new_version', { language: optionLabel.toUpperCase() })
				})
			}
		},
		[articleSid, getValues, setValue, supportedLanguages, t, trigger, langId, languages]
	)

	const handleConfirmChangeLanguage = useCallback(() => {
		if (confirmLanguage === null || !articleSid) return

		const langData = languages?.find((lang: TGetLanguage) => lang.id === confirmLanguage.langId)
		navigate(
			`${PATH.ARTICLE}/${articleSid}/${confirmLanguage.type === 'add' ? 'add' : 'edit'}/${confirmLanguage?.langId}`,
			{ replace: true }
		)
		if (langData) {
			setValue('langId', { value: langData.id, label: langData.iso })
		}
		setConfirmLanguage(null)
		setPrevLangSelection(undefined)
	}, [articleSid, confirmLanguage, languages, navigate, setValue])

	const rules = {
		maxFileSize: 1 * 1024 * 1024,
		maxNameLength: 250,
		maxFiles: 10,
		maxFilesSize: 10 * 1024 * 1024,
		acceptFileTypes: { 'image/*': [] }
	}
	const schema = useFileCategoryUploadSchema(rules)

	const {
		setValue: setFileValue,
		control: fileControl,
		handleSubmit: handleUploadSubmit,
		formState: { isValid: isUploadValid, isSubmitting: isSubmittingUpload }
	} = useForm({
		mode: 'onChange',
		defaultValues: {
			files: [],
			category: {
				label: 'Other',
				value: '1'
			}
		},
		resolver: yupResolver(schema)
	})

	const currentFiles = useMemo((): TRefFile[] => {
		return articleDetail?.refFiles ?? ([] as TRefFile[])
	}, [articleDetail?.refFiles])

	const generateFileLine = (file: TRefFile, downloadUrl: string) => {
		return `![${file.name}](${downloadUrl})`
	}

	const getFilesRemovedInContent = useCallback(() => {
		const articleContent = getValues('content')
		if (articleContent) {
			const filesRemoved = currentFiles.filter(file => !articleContent.includes(`${file.sid}.`)) ?? []
			return filesRemoved.map(file => file.sid)
		}
		return []
	}, [currentFiles, getValues])

	const getFilesAddedInContent = useCallback(() => {
		const articleContent = getValues('content')
		if (articleContent) {
			return fileUploads.filter(file => articleContent.includes(`${file.sid}.`)) ?? []
		}
		return []
	}, [fileUploads, getValues])

	const handleOnSubmitUpload: SubmitHandler<FileCategoryUploadFormValues> = useCallback(
		async values => {
			const newFiles = values.files.filter(file => Object.prototype.hasOwnProperty.call(file, 'sid') === false) ?? []

			if (newFiles.length) {
				const filesToUpload = newFiles.map(file => {
					return {
						name: file.name,
						size: file.size,
						mime: file.type,
						topic,
						category: 1,
						isPublic: true
					}
				})

				const data = await signUrlToUpload({
					files: newFiles,
					filesToUpload
				}).catch(error => {
					console.error('Error uploading files:', error)
				})

				if (!data) return

				const formatNewAttachments = Array.isArray(data.uploadUrls)
					? data.uploadUrls.map(attachment => ({
							sid: attachment.sid,
							size: Number(attachment.size || 0),
							name: attachment.name,
							mime: attachment.mime || ''
						}))
					: []

				const fileSids = formatNewAttachments.map(file => {
					return {
						sid: file.sid
					}
				})
				await makeFilesPermanent({ tempFileToAdd: fileSids })
				for (const file of formatNewAttachments) {
					const data = await getFileUrl(file.sid)
					const imageString = generateFileLine(file, data.downloadUrl)
					const current = getValues('content')
					setValue('content', current ? current + `\n\n${imageString}` : `${imageString}`)
				}

				setFileUploads(prev => [...prev, ...formatNewAttachments])
			}

			setUploadOpen(false)
		},
		[getFileUrl, getValues, makeFilesPermanent, setValue, signUrlToUpload, topic]
	)

	const handleToggleUploadModal = useCallback(
		(open: boolean) => {
			if (open) {
				setFileValue('files', [])
			}
			setUploadOpen(open)
		},
		[setFileValue]
	)

	const resetFiles = useCallback(() => {
		const filesRemovedInContent = getFilesRemovedInContent()

		if (filesRemovedInContent.length) {
			setValue('filesToDelete', filesRemovedInContent, { shouldValidate: true })
		} else {
			setValue('filesToDelete', undefined)
		}

		if (fileUploads.length) {
			const formatAttachments = getFilesAddedInContent()
			setValue('tempFilesToAdd', formatAttachments, { shouldValidate: true })
		} else {
			setValue('tempFilesToAdd', [])
		}
	}, [fileUploads, getFilesAddedInContent, getFilesRemovedInContent, setValue])

	const onFormSubmit = async (draft: boolean) => {
		resetFiles()
		const isValid = await trigger()
		if (isValid) {
			onSubmit({ ...getValues(), draft })
		}
	}

	const currentTagsWatch = watch('tags')

	return (
		<>
			<form className={classNames('tw-flex tw-flex-col', className)}>
				<div className='tw-grid tw-h-full tw-flex-1 tw-grid-cols-3 tw-gap-4'>
					<section className='tw-col-span-2 tw-flex tw-h-full tw-flex-col tw-gap-2 tw-rounded-md tw-bg-negative-strong tw-p-4'>
						<InputField placeholder={t('article.add.form.title.placeholder')} control={control} name='title' />
						<div className='tw-flex tw-items-center tw-gap-2 tw-rounded-md tw-bg-border-solid-muted tw-px-2 tw-py-2'>
							<button
								type='button'
								className='tw-cursor-pointer tw-rounded-md tw-border tw-border-solid tw-px-2 tw-py-2 tw-text-border-transparent-normal'
								onClick={() => handleToggleUploadModal(true)}
							>
								<FileText size={20} className='tw-text-primary-500' />
							</button>
						</div>
						<div className='tw-h-full [&>div]:tw-h-full'>
							<RichTextField
								control={control}
								name='content'
								placeholder={t('article.add.form.content.placeholder')}
								wrapperClassName='tw-h-full'
							/>
						</div>
					</section>
					<div className='tw-flex tw-flex-col tw-gap-4'>
						<FormRightTopContent
							isEditing={isEditing}
							articleDetail={articleDetail}
							onCancel={onCancel}
							onSubmit={onFormSubmit}
							isSubmitting={isSubmitting || isLoading}
						/>
						<TagSettingFields
							onSelectLanguage={handleSelectLanguage}
							onSelectNewTag={handleNewTag}
							onSelectTags={handleSelectTags}
							isUpdatingTags={isCreatingTag || isUpdatingTag}
							langId={langId}
							articleDetail={articleDetail}
							currentTags={currentTagsWatch}
							onShowEditTagModal={setOpenedTagId}
						/>
					</div>
				</div>
			</form>
			<Dialog w={600} isOpen={uploadOpen}>
				<div className='tw-flex tw-items-center tw-justify-between tw-px-4 tw-py-5'>
					<h3 className='tw-text-h3 tw-text-primary-strong2'>
						{t('cui_data_display.attachment_files.add_attachment')}
					</h3>
					<button className='tw-flex-shrink-0' onClick={() => handleToggleUploadModal(false)}>
						<X size={24} className='tw-text-positive-weak' />
					</button>
				</div>
				<ScrollArea className='tw-relative tw-max-h-[calc(100vh-220px)] tw-overflow-auto'>
					<FileCategoryUploadForm
						isSubmitting={isSubmittingUpload}
						isValid={isUploadValid}
						control={fileControl}
						onSubmit={handleUploadSubmit(handleOnSubmitUpload)}
						onCancel={() => handleToggleUploadModal(false)}
						hideDropzoneIfFiles={false}
						uploadRules={rules}
					/>
					<ScrollBar orientation='vertical' />
				</ScrollArea>
			</Dialog>
			<EditTagModal tagId={openedTagId} onClose={() => setOpenedTagId(null)} onSubmit={handleUpdateTag} />

			<ConfirmTagModal
				isOpen={confirmLanguage !== null}
				title={confirmLanguage?.title}
				onClose={() => {
					// restore previous selection when user cancels the confirm dialog
					if (prevLangSelection) {
						setValue('langId', prevLangSelection)
					}
					setConfirmLanguage(null)
					setPrevLangSelection(undefined)
				}}
				onConfirm={handleConfirmChangeLanguage}
			/>
		</>
	)
}

export default ArticleForm
