export enum EAssignMode {
	Change = 'CHANGE',
	Add = 'ADD',
	Remove = 'REMOVE'
}

export type TAssignMode = EAssignMode.Add | EAssignMode.Change | EAssignMode.Remove

export enum EAssignRole {
	Requester = 'requester',
	Assignee = 'assignee',
	OtherMember = 'otherMembers'
}

export type TAssignRole = EAssignRole.Requester | EAssignRole.Assignee | EAssignRole.OtherMember

export enum Status {
	ASSIGN = 'ASSIGN',
	REMOVE = 'REMOVE',
	EDIT = 'EDIT'
}
