import { useEffect, useState } from 'react'
import dayjs from 'dayjs'
import { useTranslation } from 'react-i18next'
import { InfiniteData } from '@tanstack/react-query'
import { TBankAccounts, TGetBankAccountsResponseContent } from '@/models'
import { DEFAULT_EMPTY_STRING, JP_COUNTRY_ISO } from '@/utilities'

export type IClientBankAccount = {
	id: number
	accountNumber: string
	accountHolderName: string | null
	bankName: string
	branchName: string
	isMain: boolean
	updatedAt: string
}

type IClientGetBankAccounts = {
	bankAccounts: IClientBankAccount[]
	bankAccountsOrigin: TBankAccounts
}

export const useGetBankAccountsTransform = (
	getBankAccounts?: InfiniteData<TGetBankAccountsResponseContent | undefined>
) => {
	const [data, setData] = useState<IClientGetBankAccounts>()
	const { i18n } = useTranslation()

	useEffect(() => {
		if (getBankAccounts) {
			const infiniteBankAccounts = structuredClone(getBankAccounts).pages.flatMap(page => page?.rows ?? [])
			const newData: IClientGetBankAccounts = {
				bankAccounts: infiniteBankAccounts.map(
					({
						id,
						accountNumber,
						country,
						accountHolderName,
						accountHolderNameKana,
						accountHolderNameKanji,
						bankName,
						branchName,
						isMain,
						updatedAt
					}) => ({
						id,
						accountNumber,
						accountHolderName:
							country !== JP_COUNTRY_ISO
								? accountHolderName
								: accountHolderNameKana || accountHolderNameKanji || accountHolderName,
						bankName,
						branchName,
						updatedAt: updatedAt ? dayjs(updatedAt).format('YYYY/MM/DD') : DEFAULT_EMPTY_STRING,
						isMain
					})
				),
				bankAccountsOrigin: infiniteBankAccounts
			}
			setData(newData)
		}
	}, [getBankAccounts, i18n.language])

	return data
}
