import type { RefObject } from 'react'
import useEventListener from './useEventListener'

type EventType = 'mousedown' | 'mouseup' | 'touchstart' | 'touchend'

/**
 * Hook that handles event listeners for clicks outside of a specified element
 * @param ref - Ref object of the element to listen for clicks outside of
 * @param handler - Function to call when the event is triggered
 * @param eventType - Type of event to listen for
 */
const useOnClickOutside = <T extends HTMLElement>(
	ref: RefObject<T> | RefObject<T>[],
	handler: (event: MouseEvent | TouchEvent | Event | MediaQueryList) => void,
	eventType: EventType = 'mousedown'
): void => {
	useEventListener(eventType, event => {
		const target = event.target as Node

		// Do nothing if the target is not connected element with document
		if (!target || !target.isConnected) {
			return
		}
		const isOutside = Array.isArray(ref)
			? ref.every(r => r.current && !r.current.contains(target))
			: ref.current && !ref.current.contains(target)
		if (isOutside) {
			handler(event)
		}
	})
}
export default useOnClickOutside
