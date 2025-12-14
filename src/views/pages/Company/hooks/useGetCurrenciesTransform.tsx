import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ISelectOption, TCurrencyList, TGetCurrenciesResponseContent } from '@/models'

type IClientGetOptions = {
	datas: ISelectOption[]
	datasOrigin: TCurrencyList
}

export const useGetCurrencyOptionsTransform = (getDatas?: TGetCurrenciesResponseContent) => {
	const [data, setData] = useState<IClientGetOptions>()
	const { i18n } = useTranslation()

	useEffect(() => {
		if (getDatas) {
			const infiniteDatas = getDatas.currencies
			const newData: IClientGetOptions = {
				datas: infiniteDatas.map(({ id, code }) => ({
					label: code,
					value: id
				})),
				datasOrigin: infiniteDatas
			}
			setData(newData)
		}
	}, [getDatas, i18n.language])

	return data
}
