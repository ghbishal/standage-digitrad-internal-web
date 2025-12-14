import { useCurrentUser, useGetBankAccounts } from '@/api'
import { TBankAccountDetail, TCompanyDetail } from '@/models'
import TableBody from '@standage-jp/digitrad-ui/Molecules/TableBody'
import TableWrapper from '@standage-jp/digitrad-ui/Molecules/TableWrapper'
import { Button } from '@standage-jp/digitrad-ui/Control/Buttons/Button'
import { ScrollArea, ScrollBar } from '@standage-jp/digitrad-ui/shadcnUI/scroll-area'
import TableHeader from '@standage-jp/digitrad-ui/Molecules/TableHeader'
import { useState } from 'react'
import SettingHeader from '../../../../common/components/SettingHeader'
import BankAccountForm from './BankAccountForm'
import { Plus } from 'react-feather'
import { useBankAccountsTable } from './../hooks/useBankAccountsTable'
import { useGetBankAccountsTransform } from './../hooks/useGetBankAccountsTransform'
import { useTranslation, Trans } from 'react-i18next'

interface GeneralInfoProps {
	company: TCompanyDetail
}

const DEFAULT_PAGE_LIMIT = 25

const BankAccount = ({ company }: GeneralInfoProps) => {
	const { t } = useTranslation()
	const [openFormFlg, setOpenFormFlg] = useState<number>(0)
	const [bankAccount, setBankAccount] = useState<TBankAccountDetail | null>(null)
	const { data: currentUser } = useCurrentUser()

	const {
		isLoading,
		isFetching,
		data: getBankAccountsData,
		fetchNextPage,
		hasNextPage
	} = useGetBankAccounts({
		limit: DEFAULT_PAGE_LIMIT,
		sortBy: 'updatedAt',
		asc: false,
		orgUnitUuid: company.uuid
	})

	const { bankAccounts, bankAccountsOrigin } = useGetBankAccountsTransform(getBankAccountsData) ?? {}
	const { data, dataComps, headers } = useBankAccountsTable(bankAccounts)

	const onClickRow = (index: number | string) => {
		const item = bankAccountsOrigin?.find(bankAccount => bankAccount.id.toString() === data[Number(index)].id)

		if (item) {
			setBankAccount(item)
			onOpenForm(1)
		}
	}

	const onOpenForm = (openFlg: number) => {
		setOpenFormFlg(openFlg)
		if (!openFlg) {
			setBankAccount(null)
		}
	}

	const permittedCompanies = [company.companyName]
	if (company.uuid !== currentUser?.company?.uuid && currentUser?.company?.companyName) {
		permittedCompanies.push(currentUser?.company?.companyName)
	}

	return (
		<ScrollArea className='tw-flex tw-h-full tw-flex-col tw-gap-4 tw-px-6 tw-py-4'>
			<div className='tw-flex tw-flex-col tw-gap-4'>
				<SettingHeader
					title={t('companies.bank_account.title')}
					hint={
						<Trans
							i18nKey='companies.bank_account.desc'
							values={{ company: permittedCompanies.join(` ${t('common.and')} `), count: permittedCompanies.length }}
						/>
					}
				/>
				{!isLoading && !openFormFlg && !data.length && (
					<div className='tw-mt-4 tw-flex tw-justify-end'>
						<Button className='tw-flex tw-h-[37px] tw-items-center tw-gap-1' onClick={() => onOpenForm(1)}>
							<Plus size={16} /> <span>{t('companies.bank_account.add_bank_account')}</span>
						</Button>
					</div>
				)}

				<div className='tw-relative tw-mb-3 tw-grid'>
					{!openFormFlg && (
						<TableWrapper sidebarWidth={256} horizontalPaddingTotalWidth={48}>
							<TableHeader headers={headers} />
							<TableBody
								isLoading={isLoading}
								data={data}
								dataComps={dataComps}
								headers={headers}
								onClickRow={onClickRow}
								isHighlighHoverRow
								onEmitInfiniteFetchMore={hasNextPage ? fetchNextPage : undefined}
								isInfiniteFetching={isFetching}
							></TableBody>
						</TableWrapper>
					)}

					{!!openFormFlg && (
						<BankAccountForm
							company={company}
							onOpenForm={onOpenForm}
							bankAccount={bankAccount}
							openFormFlg={openFormFlg}
						></BankAccountForm>
					)}
				</div>
			</div>
			<ScrollBar orientation='vertical' />
		</ScrollArea>
	)
}
export default BankAccount
