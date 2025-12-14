import { useGetCompanyIndustries, useGetCompanySizes } from '@/api'
import timezones from '@/assets/json/timezones.json'
import { ISelectOption } from '@/models'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
timezones.unshift({
	timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
	utc: ''
})

export const useGetIndustriesAndSizes = (): {
	industries: ISelectOption[]
	sizes: ISelectOption[]
} => {
	const { i18n } = useTranslation()

	//Languages
	const language = useMemo(() => {
		if (i18n.language === 'en') return 'en'
		return 'ja'
	}, [i18n.language])

	//Countries
	const { data: getCompanyIndustries = [] } = useGetCompanyIndustries()
	const industries = useMemo(() => {
		return (
			getCompanyIndustries?.map(({ id: value, localNames }) => ({
				value,
				label: localNames[language] ? (localNames[language] as any).content : ''
			})) || []
		)
	}, [getCompanyIndustries, language])

	const { data: getCompanySizes = [] } = useGetCompanySizes()
	const sizes = useMemo(() => {
		return (
			getCompanySizes?.map(({ id: value, localNames }) => ({
				value,
				label: localNames[language] ? (localNames[language] as any).content : ''
			})) || []
		)
	}, [getCompanySizes, language])

	return { industries, sizes }
}
