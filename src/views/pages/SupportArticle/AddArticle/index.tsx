import { FC, useEffect, useMemo } from 'react'
import { FormProvider, SubmitHandler, useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { PATH } from '@/router/path'
import { useAddArticle, useAddArticleInLanguage, useGetArticleSupportedLanguages } from '@/api/articles'
import { PageBreadcrumb } from '@/views/layout/MainLayout/Breadcrumb'
import { AddArticleFormValues, schemaAddArticle } from './schema'
import { yupResolver } from '@hookform/resolvers/yup'
import ArticleForm from './ArticleForm'
import { useGetLanguages } from '@/api'

const AddArticlePage: FC = () => {
	const params = useParams()
	const navigate = useNavigate()
	const { t } = useTranslation()

	const { articleSid, langId } = useMemo(() => {
		return {
			articleSid: params.articleSid ? params.articleSid : undefined,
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

	const { mutateAsync: addArticleMutate, isPending: isAddingArticle } = useAddArticle()
	const { mutateAsync: addLocalizedArticleMutate, isPending: isAddingLocalizedArticle } = useAddArticleInLanguage()

	const { data: languages, isLoading: isLoadingLanguages } = useGetLanguages()
	const {
		data: supportedLanguages,
		isLoading: isLoadingSupportedLangs,
		isError: isSupportedLangsError
	} = useGetArticleSupportedLanguages(articleSid as string, {
		enabled: !!articleSid
	})

	useEffect(() => {
		/**
		 * Route guard for add localized
		 */
		if (isLoadingLanguages || isLoadingSupportedLangs || (!articleSid && !langId)) return
		if (!langId || !articleSid || isSupportedLangsError) {
			navigate(PATH.ARTICLE, { replace: true })
			return
		}
		const isLangAvailable = !supportedLanguages?.includes(langId)
		const isLangSupported = languages?.find(lang => lang.id === langId)
		if (!isLangSupported || !isLangAvailable) {
			navigate(PATH.ARTICLE, { replace: true })
		}
	}, [
		articleSid,
		isLoadingLanguages,
		isLoadingSupportedLangs,
		isSupportedLangsError,
		langId,
		languages,
		navigate,
		supportedLanguages
	])

	const onSubmit: SubmitHandler<AddArticleFormValues> = async values => {
		const { tags, langId: formLangId, ...rest } = values
		const requestData = {
			...rest,
			tags: tags.map(tag => tag.value)
		}

		try {
			if (articleSid) {
				await addLocalizedArticleMutate({ langId: formLangId.value, articleSid, data: requestData })
			} else {
				await addArticleMutate({ langId: formLangId.value, data: requestData })
			}
			navigate(PATH.ARTICLE)
		} catch (error) {
			console.error(error)
		}
	}

	return (
		<FormProvider {...methods}>
			<div className='tw-flex tw-h-full tw-flex-col'>
				<PageBreadcrumb
					breadcrumbs={[
						{
							title: t('article.list.title'),
							to: PATH.ARTICLE
						},
						{
							title: t('article.add.title'),
							to: '#',
							isActive: true
						}
					]}
				/>

				<ArticleForm
					onCancel={() => {
						navigate(PATH.ARTICLE)
					}}
					langId={langId}
					articleSid={articleSid}
					onSubmit={onSubmit}
					isLoading={isAddingArticle || isAddingLocalizedArticle}
					className='tw-flex-1'
				/>
			</div>
		</FormProvider>
	)
}

export default AddArticlePage
