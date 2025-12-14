import Spinner from '@standage-jp/digitrad-ui/Atoms/Spinner'
import { AlertTriangle } from 'react-feather'

interface SelectedTagProps {
	label: string
	onClick?: () => void
	isLoading?: boolean
	translationAvailable?: boolean // true: If there are tags translated in the selected language
}

const SelectedTag: React.FC<SelectedTagProps> = ({ label, onClick, isLoading, translationAvailable = false }) => {
	const handleTagClick = (event: React.MouseEvent) => {
		if (onClick) {
			event.stopPropagation()
			onClick?.()
		}
	}

	return (
		<div key={label} className='tw-flex tw-items-center tw-gap-1 tw-p-1' onClick={handleTagClick}>
			{isLoading && <Spinner size='sm' type='loader' />}
			{/* If there are no translated tags in the selected language, a warning will be displayed. */}
			{!isLoading && !translationAvailable && <AlertTriangle size={14} className='tw-inline' />}
			<span>{label}</span>
		</div>
	)
}

export default SelectedTag
