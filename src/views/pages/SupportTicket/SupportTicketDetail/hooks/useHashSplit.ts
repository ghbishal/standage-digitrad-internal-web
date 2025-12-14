import { useMemo } from 'react'
import { useLocation } from 'react-router-dom'

const useHashSplit = () => {
	const location = useLocation()

	const { activeTab, encodedTicketId } = useMemo(() => {
		const { hash } = location
		const [encodedId, tab] = hash.replace('#modal/', '').split('/')

		return {
			encodedTicketId: encodedId || '',
			activeTab: ['detail', 'internal-chat', 'external-chat', 'change-log'].includes(tab) ? tab : 'external-chat'
		}
	}, [location])

	return { activeTab, encodedTicketId }
}

export default useHashSplit
