const history: {
	// eslint-disable-next-line @typescript-eslint/ban-types
	navigate?: Function | null
	// eslint-disable-next-line @typescript-eslint/ban-types
	push: Function
} = {
	navigate: null,
	push: (page: string, ...rest: [x: string]) => (history.navigate ? history.navigate(page, ...rest) : null)
}

export default history
