import { BodyRow, DefaultComp, HeaderItem } from '@standage-jp/digitrad-ui'
import { IClientBankAccount } from './useGetBankAccountsTransform'
import { OverFlowTextEllipsisWithTooltip } from '@/views/common/components/OverFlowTextEllipsisWithTooltip'
import { useTranslation } from 'react-i18next'

export const useBankAccountsTable = (tableData: IClientBankAccount[] = []) => {
	const { t } = useTranslation()
	const dataComps: { [x: string]: DefaultComp } = {
		TEXT_TOOLTIP_OVERFLOW: OverFlowTextEllipsisWithTooltip as unknown as DefaultComp
	}

	const generateData = (data: IClientBankAccount[]) => {
		return data.map(({ id, bankName, branchName, accountHolderName, accountNumber, updatedAt }) => {
			const rowList: BodyRow = [
				{
					cellId: '1',
					componentType: 'TEXT_TOOLTIP_OVERFLOW',
					propsData: {
						text: bankName
					}
				},
				{
					cellId: '2',
					componentType: 'TEXT_TOOLTIP_OVERFLOW',
					propsData: {
						text: branchName
					}
				},
				{
					cellId: '3',
					componentType: 'TEXT_TOOLTIP_OVERFLOW',
					propsData: {
						text: accountHolderName
					}
				},
				{
					cellId: '3',
					componentType: 'TEXT_TOOLTIP_OVERFLOW',
					propsData: {
						text: accountNumber
					}
				},
				{
					cellId: '4',
					text: updatedAt,
					isMaxContent: true
				}
			]

			return {
				id: id.toString(),
				rowList
			}
		})
	}

	const headers: Partial<HeaderItem>[] = [
		{
			field: 'bankName',
			position: 'start',
			title: t('companies.bank_account.bank_name'),
			widthRange: ['20%', '20%'],
			hasSort: false,
			config: {
				isHoverTitle: true
			}
		},
		{
			field: 'branchName',
			position: 'start',
			title: t('companies.bank_account.branch_name'),
			widthRange: ['20%', '20%'],
			hasSort: false,
			config: {
				isHoverTitle: true
			}
		},
		{
			field: 'accountHolderName',
			position: 'start',
			title: t('companies.bank_account.account_holder_name'),
			widthRange: ['20%', '20%']
		},
		{
			field: 'accountNumber',
			position: 'start',
			title: t('companies.bank_account.account_number'),
			widthRange: ['20%', '20%']
		},
		{
			field: 'updatedAt',
			hasSort: false,
			position: 'start',
			title: t('companies.bank_account.last_updated_at'),
			config: {
				isHoverTitle: true
			}
		}
	]

	return {
		data: generateData(tableData),
		dataComps,
		headers
	}
}
