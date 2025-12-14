export const PRIORITY_STATUS_COLOR = {
	LOW: 'warning',
	MEDIUM: 'secondary',
	HIGH: 'danger'
}

export const PRIORITY_OPTIONS = [
	{ value: 'LOW', label: 'LOW' },
	{ value: 'MEDIUM', label: 'MEDIUM' },
	{ value: 'HIGH', label: 'HIGH' }
]

export const TOPIC_TO_TEXT_MAP: Record<string, string> = {
	'system/other_info/all': 'role.service.all.name',
	'system/other_info/bec': 'role.service.bec.name',
	'system/other_info/elema': 'role.service.elema.name',
	'system/other_info/pmt': 'role.service.pmt.name',
	'system/other_info/int': 'role.service.int.name',
	'system/other_info/sup': 'role.service.sup.name'
}
