import { Draft } from 'immer'
import { create } from 'zustand'
import { devtools, subscribeWithSelector } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'

type DispatchAction<Type = string, Payload = unknown> = {
	type: Type
	payload: Payload
}

type CreateStoreState<InitialState, Action> = {
	dispatch: (action: Action) => void
} & InitialState

export const createReducerStore = <InitialState extends object, Action extends DispatchAction>(
	initialState: InitialState,
	reducer: (state: Draft<InitialState>, action: Action) => void
) =>
	create<CreateStoreState<InitialState, Action>>()(
		devtools(
			subscribeWithSelector(
				immer(set => ({
					...initialState,
					dispatch: action => set(state => reducer(state, action), undefined, action)
				}))
			)
		)
	)

export const createActionStore = <Type extends string, Payload>({ type, payload }: DispatchAction<Type, Payload>) => ({
	type: type,
	payload: payload
})
