import { useEffect, useState } from 'react'
import dayjs from 'dayjs'
import { useTranslation } from 'react-i18next'
import { InfiniteData } from '@tanstack/react-query'
import { checkIsDisabled, DEFAULT_EMPTY_STRING } from '@/utilities'
import { TCompanyList, TGetCompanyListResponseContent } from '@/models'

export type IClientCompany = {
	sid: string
	companyName: string
	companyNameNative: string
	shortName?: string
	updatedAt: string
	isDisabled?: boolean
}

type IClientGetCompanies = {
	companies: IClientCompany[]
	companiesOrigin: TCompanyList
}

export const useGetCompaniesTransform = (getDatas?: InfiniteData<TGetCompanyListResponseContent | undefined>) => {
	const [data, setData] = useState<IClientGetCompanies>()
	const { i18n } = useTranslation()

	useEffect(() => {
		if (getDatas) {
			const infiniteCompanies = structuredClone(getDatas).pages.flatMap(page => page?.rows ?? [])
			const newData: IClientGetCompanies = {
				companies: infiniteCompanies.map(
					({ sid, companyName, companyNameNative, shortName, updatedAt, disabledAt }) => ({
						sid,
						companyName,
						companyNameNative: companyNameNative || DEFAULT_EMPTY_STRING,
						shortName: shortName || DEFAULT_EMPTY_STRING,
						updatedAt: updatedAt ? dayjs(updatedAt).format('YYYY/MM/DD') : DEFAULT_EMPTY_STRING,
						isDisabled: disabledAt ? checkIsDisabled(disabledAt) : false
					})
				),
				companiesOrigin: infiniteCompanies
			}
			setData(newData)
		}
	}, [getDatas, i18n.language])

	return data
}
