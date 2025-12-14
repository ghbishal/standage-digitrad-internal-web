import { DEFAULT_EMPTY_STRING } from '@/utilities'
import { FC, useMemo } from 'react'
import Badge from '@standage-jp/digitrad-ui/Atoms/Badge'
import { ISelectOption } from '@/models'

interface ProjectAndTicketTypesProps {
	project?: ISelectOption
	ticketTypes?: ISelectOption[]
}

export const ProjectAndTicketTypesBadge: FC<ProjectAndTicketTypesProps> = ({ project, ticketTypes }) => {
	const ticketTypeBadges = useMemo(() => {
		if (!ticketTypes?.length) {
			return []
		}

		return ticketTypes.map((ticketType, index) => (
			<Badge key={index} color='danger' size='md' customClassname='tw-w-fit'>
				{ticketType.label}
			</Badge>
		))
	}, [ticketTypes])

	const showProjectBadge = !!project
	const showTicketBadges = ticketTypeBadges.length > 0
	const showEmptyState = !showProjectBadge && !showTicketBadges

	return (
		<div className='tw-flex tw-flex-col tw-gap-2'>
			{showProjectBadge && (
				<Badge color='primary' size='md' customClassname='tw-w-fit'>
					{project.label}
				</Badge>
			)}

			{showTicketBadges && <span className='tw-flex tw-flex-wrap tw-gap-2'>{ticketTypeBadges}</span>}

			{showEmptyState && <span className='tw-text-positive-normal'>{DEFAULT_EMPTY_STRING}</span>}
		</div>
	)
}
