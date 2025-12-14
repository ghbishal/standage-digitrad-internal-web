import { ISelectOption, TCompanyList } from '@/models'
import UserAvatar from '@standage-jp/digitrad-ui/Molecules/UserAvatar'
import { useMemo } from 'react'

export type IClientCompany = {
	id: string
	companyName: string
	companyNameNative: string
	shortName: string
	updatedAt: string
}

type IClientGetCompanies = {
	companies: ISelectOption[]
}

export const useGetCompanyOptionsTransform = (
	getCompanies?: TCompanyList,
	isUuidValue?: boolean
): IClientGetCompanies => {
	const companies = useMemo(() => {
		return (
			getCompanies?.map(({ sid, uuid, companyName, logo }) => ({
				value: isUuidValue ? uuid : sid,
				label: companyName,
				icon: (
					<UserAvatar
						className="'tw-flex tw-border-negative-strong' tw-items-center tw-rounded-full tw-border-[1.5px]"
						key={isUuidValue ? uuid : sid}
						avatar={logo ?? undefined}
						companyName={companyName}
						isCompanyAvatar
						avatarSize={24}
					/>
				)
			})) || []
		)
	}, [getCompanies, isUuidValue])
	return { companies }
}
