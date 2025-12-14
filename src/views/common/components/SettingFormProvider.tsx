import classNames from 'classnames'
import { PropsWithChildren, createContext } from 'react'
import { Edit2 } from 'react-feather'

type SettingFormContextType = {
	isOpenEdit: boolean
	setIsOpenEdit?: (theme: boolean) => void
}

export const SettingFormContext = createContext<SettingFormContextType | undefined>(undefined)
const SettingFormProvider = ({ children, isOpenEdit, setIsOpenEdit }: PropsWithChildren & SettingFormContextType) => {
	return (
		<SettingFormContext.Provider value={{ isOpenEdit, setIsOpenEdit }}>
			<div
				onClick={() => {
					!isOpenEdit && setIsOpenEdit && setIsOpenEdit(true)
				}}
				className={classNames('tw-group tw-flex tw-items-center  tw-rounded ', {
					'hover: tw-cursor-pointer hover:tw-bg-option-hover': !isOpenEdit && setIsOpenEdit
				})}
			>
				<div className='tw-w-full'>{children}</div>
				{!isOpenEdit && setIsOpenEdit && (
					<Edit2 className='tw-mr-4 tw-text-negative-strong tw-ease-in-out group-hover:tw-text-primary-strong2' />
				)}
			</div>
		</SettingFormContext.Provider>
	)
}

export default SettingFormProvider
