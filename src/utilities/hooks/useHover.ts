import useEventListener from '@standage-jp/digitrad-ui/hooks/useEventListener'
import { RefObject, useState } from 'react'

/**
 * Hook that handles event listeners for hover events
 * @param elementRef - Ref object of the element to listen for hover events
 * @returns boolean - Whether the element is being hovered over
 * @example
 * const elementRef = useRef(null)
 * const isHovered = useHover(elementRef)
 */
const useHover = <T extends HTMLElement = HTMLElement>(elementRef: RefObject<T>): boolean => {
	const [value, setValue] = useState<boolean>(false)

	const handleMouseEnter = () => {
		setValue(true)
	}

	const handleMouseLeave = () => {
		setValue(false)
	}

	useEventListener('mouseenter', handleMouseEnter, elementRef)
	useEventListener('mouseleave', handleMouseLeave, elementRef)
	return value
}
export default useHover
