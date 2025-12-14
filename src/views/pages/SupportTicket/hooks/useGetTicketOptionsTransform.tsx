import { ISelectOption } from '@/models'
import { useMemo } from 'react'
import { useGetProjects, useGetTicketTypes, useGetPriorities, useGetStatuses } from '@/api'
import { useTranslation } from 'react-i18next'
import { Language } from '@/utilities/constants'
import { getTicketTypesByTypePermission } from '@/acl/usePermission'

interface IGetTIcketOptionsProps {
	checkPermissionFlag?: boolean
}

export const useGetTIcketOptions = ({ checkPermissionFlag }: IGetTIcketOptionsProps = {}): {
	projects: ISelectOption[]
	ticketTypes: ISelectOption[]
	priorities: ISelectOption[]
	statuses: ISelectOption[]
	loading: boolean
} => {
	const transformToSelectOptions = <T extends { id: number; content: string }>(items: T[]): ISelectOption[] => {
		return items.map(({ id: value, content }) => ({ value, label: content }))
	}
	const { i18n } = useTranslation()
	const langId = Language[i18n.language.toUpperCase() as keyof typeof Language] || Language.JA

	const { data: getProjects = [], isLoading: loadingProjects } = useGetProjects(langId)
	const { data: getTicketTypes = [], isLoading: loadingTicketTypes } = useGetTicketTypes(langId)
	const { data: getPriorities = [], isLoading: loadingPriorities } = useGetPriorities(langId)
	const { data: getStatuses = [], isLoading: loadingStatuses } = useGetStatuses(langId)

	const projects = useMemo(() => transformToSelectOptions(getProjects), [getProjects])
	const ticketTypes = useMemo(() => {
		if (checkPermissionFlag) {
			const typesLimit = getTicketTypesByTypePermission('fe_tech_support')
			if (Array.isArray(typesLimit)) {
				const newTicketTypes = getTicketTypes.filter(item => typesLimit.includes(item.id))
				return transformToSelectOptions(newTicketTypes)
			}
		}

		return transformToSelectOptions(getTicketTypes)
	}, [getTicketTypes, checkPermissionFlag])
	const priorities = useMemo(() => transformToSelectOptions(getPriorities), [getPriorities])
	const statuses = useMemo(() => transformToSelectOptions(getStatuses), [getStatuses])

	const loading = loadingProjects || loadingTicketTypes || loadingPriorities || loadingStatuses

	return { projects, ticketTypes, priorities, statuses, loading }
}
