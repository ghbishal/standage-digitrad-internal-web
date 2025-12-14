import { useEffect, useRef } from 'react'

export const useResizeObserver = (callback: ResizeObserverCallback, ele?: HTMLElement) => {
	const observer = useRef<ResizeObserver>()

	useEffect(() => {
		if (!observer.current) {
			observer.current = new ResizeObserver(callback)
		}

		if (ele) {
			observer.current.observe(ele)
		}

		return () => {
			if (ele && observer.current) {
				observer.current.unobserve(ele)
			} else {
				observer.current?.disconnect()
			}
		}
	}, [callback, ele])
}
