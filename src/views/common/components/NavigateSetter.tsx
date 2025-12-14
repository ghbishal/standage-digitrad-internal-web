import history from '@/utilities/history'
import { useNavigate } from 'react-router-dom'

export const NavigateSetter = () => {
	history.navigate = useNavigate()

	return null
}
