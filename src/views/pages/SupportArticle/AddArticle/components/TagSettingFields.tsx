import { SelectField } from '@standage-jp/digitrad-ui/Form/Molecules/SelectField'
import { FC, useEffect, useMemo, useState, useCallback } from 'react'
import { Settings } from 'react-feather'
import { useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { AddArticleFormValues } from '../schema'
import { IBaseSelectOption as BaseSelectOption, ISelectOptions, ISelectValue } from '@standage-jp/digitrad-ui'

interface IBaseSelectOption extends BaseSelectOption {
	translationAvailable?: boolean
}

import { useGetLanguages, useGetTags } from '@/api'
import SelectedTag from './SelectedTag'
import { Language, useDebounce } from '@/utilities'
import { TGetArticleByIdResponseContent, TGetTagsResponse } from '@/models'

interface TagSettingFieldsProps {
	onSelectLanguage?: (option?: ISelectValue) => void
	onSelectTags?: (option?: ISelectValue) => void
	onSelectNewTag?: (newVal: string | number) => void
	isUpdatingTags?: boolean
	langId?: number
	articleDetail?: TGetArticleByIdResponseContent
	currentTags: ISelectOptions
	onShowEditTagModal?: (tagId: number) => void
}

const TagSettingFields: FC<TagSettingFieldsProps> = ({
	onSelectLanguage,
	onSelectTags,
	onSelectNewTag,
	isUpdatingTags,
	langId,
	articleDetail,
	currentTags,
	onShowEditTagModal
}) => {
	const { control } = useFormContext<AddArticleFormValues>()
	const { t } = useTranslation()
	const [searchInput, setSearchInput] = useState('')
	const [tagsSelected, setTagsSelected] = useState<TGetTagsResponse>([])

	const { data: languages } = useGetLanguages()
	const { data: searchedTags, isLoading: isLoadingTags } = useGetTags({
		namePartial: searchInput
	})

	const tagIdsSelected = useMemo(() => {
		return currentTags.map(tag => Number(tag.value)) ?? []
	}, [currentTags])

	const tagIdsSaved = useMemo(() => {
		return articleDetail?.tags.map(tag => tag.id) ?? []
	}, [articleDetail])

	const { data: tagsSaved } = useGetTags(
		{
			tagIds: tagIdsSelected ?? []
		},
		{ enabled: !!tagIdsSelected.length }
	)

	const langOptions: ISelectOptions = useMemo(() => {
		return (
			languages?.map(language => ({
				value: language.id,
				label: language.iso
			})) ?? []
		)
	}, [languages])

	useEffect(() => {
		if (!tagsSaved?.pages.length) {
			return
		}
		const tags = tagsSaved.pages.flatMap(page => page.rows) ?? []
		setTagsSelected(tags)
	}, [tagsSaved])

	const transformTagOptions = useCallback(
		(tags: TGetTagsResponse) => {
			return tags.map(tag => {
				const translations = tag.translations ?? []

				const findTag = translations.find(translation => translation.languageId === langId)
				let translationAvailable = findTag ? true : false
				if (!findTag && Number(langId) === Language.EN) {
					translations.push({
						languageId: Number(langId),
						name: tag.name,
						description: tag.description
					})
					translationAvailable = true
				} else if (!translationAvailable) {
					translationAvailable = currentTags.some(
						currentTag => currentTag.value === tag.id && !!(currentTag as IBaseSelectOption).translationAvailable
					)
				}

				return {
					value: tag.id,
					label: tag.name,
					translations: translations,
					translationAvailable: translationAvailable,
					component: (
						<SelectedTag
							key={tag.id}
							label={tag.name}
							translationAvailable={translationAvailable}
							onClick={() => (onShowEditTagModal ? onShowEditTagModal(tag.id) : undefined)}
						/>
					) // In tag's selectOption, pass true for translationAvailable to not display a warning icon.
				}
			})
		},
		[currentTags, langId, onShowEditTagModal]
	)

	const tagOptionsSelected: ISelectOptions = useMemo(() => {
		if (!tagsSelected.length) return []
		return transformTagOptions(tagsSelected)
	}, [tagsSelected, transformTagOptions])

	const tagOptions: ISelectOptions = useMemo(() => {
		const tags = searchedTags?.pages.length
			? (searchedTags.pages.flatMap(page => page.rows) ?? [])?.filter(tag => {
					return !tagIdsSaved?.includes(tag.id)
				})
			: []

		const tagOptionsSearched = transformTagOptions(tags)
		return [...tagOptionsSearched, ...tagOptionsSelected]
	}, [searchedTags, tagIdsSaved, tagOptionsSelected, transformTagOptions])

	const onSelectChange = (options?: ISelectValue) => {
		if (options) {
			const tagIds = (options as IBaseSelectOption[]).map(option => Number(option.value))
			const idsSelected = tagsSelected.map(tag => tag.id)
			const tagIdsFiltered = tagIds.filter(tagId => !idsSelected.includes(tagId))

			if (tagIdsFiltered.length && searchedTags?.pages.length) {
				const tags = (searchedTags.pages.flatMap(page => page.rows) ?? [])?.filter(tag => {
					return tagIdsFiltered.includes(tag.id)
				})

				setTagsSelected([...tagsSelected, ...tags])
			}
		}

		onSelectTags?.(options)
	}

	const onFilterChange = useDebounce((value: string) => {
		setSearchInput(value)
	}, 500)

	return (
		<section className='tw-col-span-1 tw-h-full tw-rounded-md tw-bg-negative-strong tw-p-4'>
			<div className='tw-flex tw-items-center tw-gap-2'>
				<Settings size={20} />
				<label className='tw-text-lg'>{t('article.add.setting.title')}</label>
			</div>
			<hr className='tw-my-4 tw-w-full tw-border-t-2 tw-border-dashed tw-border-trans-muted' />

			<SelectField
				label={t('article.add.setting.language.title')}
				placeholder={t('article.add.setting.language.placeholder')}
				options={langOptions}
				control={control}
				onOptionSelected={onSelectLanguage}
				isRequired
				name='langId'
				canFilter={false}
			/>

			<p className='tw-mb-1 tw-mt-6 tw-text-base tw-text-positive-strong'>{t('article.add.setting.tag.title')}</p>
			<p className='tw-mb-1 tw-text-sm tw-text-dark-weak1' style={{ whiteSpace: 'pre-line', lineHeight: '1.5' }}>
				{t('article.add.setting.tag.explanation')}
			</p>
			<SelectField
				label={t('article.add.setting.tag.label')}
				placeholder={t('article.add.setting.tag.placeholder')}
				options={tagOptions}
				control={control}
				isRequired
				name='tags'
				canFilter
				isMultiSelect
				displayClearIcon
				disable={false}
				fromOptionsOnly={false}
				isLoading={isUpdatingTags || isLoadingTags}
				onOptionSelected={options => {
					onSelectChange(options)
					/**
					 * Clear search input after selecting tags
					 */
					setSearchInput('')
				}}
				onNewValue={value => {
					onSelectNewTag?.(value)
					/**
					 * Clear search input after selecting tags
					 */
					setSearchInput('')
				}}
				onFilterChange={onFilterChange}
				onClearIconClick={() => {
					onSelectChange([])
				}}
				selectMenuProps={{
					className: 'tw-max-h-[200px] tw-h-fit'
				}}
			/>
		</section>
	)
}

export default TagSettingFields
