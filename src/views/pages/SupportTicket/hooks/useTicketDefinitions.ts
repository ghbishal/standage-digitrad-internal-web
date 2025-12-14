import { useGetProjects, useGetPriorities, useGetStatuses, useGetTicketTypes } from '@/api'

/**
 * Fetches various ticket definitions (statuses, projects, priorities, and ticket types) based on the language ID.
 *
 * @param langId - ID of the current language used for fetching data.
 * @returns - An object containing arrays of different ticket definitions.
 *
 * @example
 * const langId = 1; // Japanese language
 * const { statuses, projects, priorities, ticketTypes } = useTicketDefinitions(langId);
 */
export const useTicketDefinitions = (langId: number) => {
	const { data: statuses = [] } = useGetStatuses(langId)
	const { data: projects = [] } = useGetProjects(langId)
	const { data: priorities = [] } = useGetPriorities(langId)
	const { data: ticketTypes = [] } = useGetTicketTypes(langId)

	return {
		statuses,
		projects,
		priorities,
		ticketTypes
	}
}
