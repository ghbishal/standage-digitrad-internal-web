import { create } from 'zustand'

interface IGlobalState {
	currentUuidEnv: string | undefined
	setCurrentUuidEnv: (uuidEnv?: string) => void
}

export const useGlobalState = create<IGlobalState>(set => ({
	currentUuidEnv: undefined,
	setCurrentUuidEnv: uuidEnv => set({ currentUuidEnv: uuidEnv })
}))

export default useGlobalState
