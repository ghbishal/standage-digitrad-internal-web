import { useContext } from 'react'
import { SettingFormContext } from '../../../../common/components/SettingFormProvider'

export const useSettingFormContext = () => {
	const context = useContext(SettingFormContext)

	if (!context) {
		throw new Error('useSettingFormContext must be used inside the ThemeProvider')
	}

	return context
}
