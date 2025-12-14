import { FormProvider, SubmitHandler, useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { PATH } from '@/router/path'
import ArticleForm from '../AddArticle/ArticleForm'
import { AddArticleFormValues, schemaAddArticle } from '../AddArticle/schema'
import { yupResolver } from '@hookform/resolvers/yup'
import { FC, useEffect, useMemo } from 'react'
import { useGetArticleById, useUpdateArticle } from '@/api'
import { PageBreadcrumb } from '@/views/layout/MainLayout/Breadcrumb'
import Spinner from '@standage-jp/digitrad-ui/Atoms/Spinner'

const EditArticlePage: FC = () => {
	const params = useParams()
	const navigate = useNavigate()
	const { t } = useTranslation()

	const { articleSid, langId } = useMemo(() => {
		return {
			articleSid: params.articleSid ? params.articleSid : '',
			langId: params.langId ? Number(params.langId) : undefined
		}
	}, [params])

	const methods = useForm<AddArticleFormValues>({
		defaultValues: {
			content: '',
			langId: undefined,
			title: '',
			tags: [],
			draft: false
		},
		resolver: yupResolver(schemaAddArticle),
		mode: 'onChange'
	})
	const { isLoading: isLoadingArticleDetail, isError: isArticleError } = useGetArticleById(
		{
			articleSid,
			langId: langId ?? 0
		},
		{ enabled: !!articleSid }
	)

	useEffect(() => {
		if (isArticleError) {
			navigate(PATH.ARTICLE, { replace: true })
		}
	}, [isArticleError, navigate])

	const { mutateAsync: updateArticleMutate, isPending: isUpdatingArticle } = useUpdateArticle()

	const onSubmit: SubmitHandler<AddArticleFormValues> = async values => {
		if (!articleSid) return
		const { tags, langId: formLangId, ...rest } = values
		const requestData = {
			...rest,
			tags: tags.map(tag => `${tag.value}`)
		}

		try {
			await updateArticleMutate({ langId: formLangId.value, articleSid, data: requestData })
			navigate(PATH.ARTICLE)
		} catch (error) {
			console.error(error)
		}
	}

	if (isLoadingArticleDetail)
		return (
			<div className='tw-flex tw-size-full tw-items-center tw-justify-center tw-rounded-md tw-bg-negative-strong'>
				<Spinner size='lg' type='loader' />
			</div>
		)

	return (
		<FormProvider {...methods}>
			<div className='tw-relative tw-flex tw-h-full tw-flex-col'>
				<PageBreadcrumb
					breadcrumbs={[
						{
							title: t('article.list.title'),
							to: PATH.ARTICLE
						},
						{
							title: t('article.edit.title'),
							to: '#',
							isActive: true
						}
					]}
				/>

				<ArticleForm
					onCancel={() => {
						navigate(PATH.ARTICLE)
					}}
					onSubmit={onSubmit}
					isLoading={isUpdatingArticle}
					langId={langId}
					articleSid={articleSid}
					className='tw-flex-1'
					isEditing
				/>
			</div>
		</FormProvider>
	)
}

export default EditArticlePage
