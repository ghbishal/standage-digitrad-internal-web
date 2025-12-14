import { ISelectOption } from '@/models/common'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

export const useGetBankAccountTypesTransform = (): {
	bankAccountTypes: ISelectOption[]
} => {
	const { t } = useTranslation()
	const datasTransform = useMemo(() => {
		return [
			{ label: t('companies.bank_account.account_type_options.futsuu'), value: 1 },
			{ label: t('companies.bank_account.account_type_options.touza'), value: 2 }
		]
	}, [t])

	return { bankAccountTypes: datasTransform }
}
