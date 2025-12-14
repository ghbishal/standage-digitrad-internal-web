import { useMemo } from 'react'
import { FilterMenuData, FilterMenuOptionValue } from '@standage-jp/digitrad-ui/Control/FilterMenu'
import { useLocalStorage } from './useLocalStorage'
import { useCurrentUser } from '@standage-jp/digitrad-ui/hooks'

type USER_ID = string
type TOPIC = 'GLOBAL_TICKET_FILTER'
type LOCAL_STORAGE_KEY = `PRESET_FILTER:${USER_ID}:${TOPIC}`

type UseManagePresetFilterProps = {
	topic: TOPIC
}
export const useManagePresetFilter = <
	T extends Record<string, FilterMenuOptionValue> = {
		[key: string]: FilterMenuOptionValue
	}
>(
	props: UseManagePresetFilterProps
) => {
	const { topic } = props
	const { data: currentUser } = useCurrentUser()

	const [value, setValue, removeValue] = useLocalStorage<FilterMenuData<T>[] | undefined>(
		`PRESET_FILTER:${currentUser?.uuid ?? 'GUEST'}:${topic}` as LOCAL_STORAGE_KEY,
		[]
	)

	const isEmpty = useMemo(() => value === undefined, [value])

	return { presets: value, isPresetsEmpty: isEmpty, setPresets: setValue, clearPresets: removeValue }
}
