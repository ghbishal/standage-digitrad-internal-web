import { useGetCountries } from '@/api'
import { ISelectOption } from '@/models'
import { LANGUAGES_TYPE } from '@/utilities'
import { countries } from 'country-data'
import { ReactNode, useMemo } from 'react'
import ReactCountryFlag from 'react-country-flag'
import timezones from '@/assets/json/timezones.json'
timezones.unshift({
	timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
	utc: ''
})

export type IClientCountry = {
	icon?: ReactNode
	value: string
	label: string
}

export const useGetCountriesAndTimezonesAndLanguagesTransform = (): {
	countries: ISelectOption[]
	languages: ISelectOption[]
	timezones: ISelectOption[]
} => {
	//Countries
	const { data: getCountries = [] } = useGetCountries()
	const countriesTransform = useMemo(() => {
		return (
			getCountries?.map(({ id: value, iso }) => ({
				value: String(value),
				iso,
				label: countries[iso].name,
				icon: <ReactCountryFlag countryCode={String(iso).toLowerCase()} svg />
			})) || []
		)
	}, [getCountries])

	//Languages
	const languages = useMemo(() => {
		return [
			{ value: 'en', label: LANGUAGES_TYPE.en },
			{ value: 'ja', label: LANGUAGES_TYPE.ja }
		]
	}, [])

	//Timezones
	const timezonesTransform = useMemo(() => {
		return timezones.map(({ timezone, utc }, index) => {
			if (index === 0) {
				return { value: timezone, label: `AUTO–Use device time` }
			}
			return { value: timezone, label: `${utc}–${timezone}` }
		})
	}, [])

	return { countries: countriesTransform, languages, timezones: timezonesTransform }
}

export const useGetCountriesTransform = (): {
	countries: ISelectOption[]
} => {
	//Countries
	const { data: getCountries = [] } = useGetCountries()
	const countriesTransform = useMemo(() => {
		return (
			getCountries?.map(({ id: value, iso }) => ({
				value,
				iso,
				label: countries[iso].name,
				icon: <ReactCountryFlag countryCode={String(iso).toLowerCase()} svg />
			})) || []
		)
	}, [getCountries])
	return { countries: countriesTransform }
}
