export const DURATION_OPTIONS = [
	{ value: 30, label: '30 minutes' },
	{ value: 60, label: '60 minutes' },
	{ value: 90, label: '90 minutes' },
	{ value: 120, label: '120 minutes' },
	{ value: 150, label: '150 minutes' },
	{ value: 180, label: '180 minutes' }
]

export const EVENT_TYPE_ID_STATUS: Record<
	number,
	{
		name: string
		color: string
	}
> = {
	28: {
		name: 'UPCOMING',
		color: 'danger'
	},
	29: {
		name: 'START',
		color: 'important'
	},
	30: {
		name: 'END',
		color: 'secondary'
	}
}

export const EVENT_TYPE_OPTIONS = [
	{ value: 28, label: 'UPCOMING' },
	{ value: 29, label: 'START' },
	{ value: 30, label: 'END' }
]
