import { Language } from './common'

export const COMMON_COLORS = {
	primaryWeak2: 'tw-text-primary-weak2',
	secondaryWeak2: 'tw-text-secondary-weak2',
	successWeak2: 'tw-text-success-weak2',
	messageWeak2: 'tw-text-message-weak2',
	infoWeak2: 'tw-text-info-weak2',
	warningWeak2: 'tw-text-warning-weak2',
	cautionWeak2: 'tw-text-caution-weak2',
	importantWeak2: 'tw-text-important-weak2',
	dangerWeak2: 'tw-text-danger-weak2',
	primaryBase: 'tw-text-primary-base',
	secondaryBase: 'tw-text-secondary-base',
	successBase: 'tw-text-success-base',
	messageBase: 'tw-text-message-base',
	infoBase: 'tw-text-info-base',
	warningBase: 'tw-text-warning-base',
	cautionBase: 'tw-text-caution-base',
	importantBase: 'tw-text-important-base',
	dangerBase: 'tw-text-danger-base',
	primaryStrong1: 'tw-text-primary-strong1',
	secondaryStrong1: 'tw-text-secondary-strong1',
	successStrong1: 'tw-text-success-strong1',
	messageStrong1: 'tw-text-message-strong1',
	infoStrong1: 'tw-text-info-strong1',
	warningStrong1: 'tw-text-warning-strong1',
	cautionStrong1: 'tw-text-caution-strong1',
	importantStrong1: 'tw-text-important-strong1',
	dangerStrong1: 'tw-text-danger-strong1',
	primaryStrong2: 'tw-text-primary-strong2',
	secondaryStrong2: 'tw-text-secondary-strong2',
	successStrong2: 'tw-text-success-strong2',
	messageStrong2: 'tw-text-message-strong2',
	infoStrong2: 'tw-text-info-strong2',
	warningStrong2: 'tw-text-warning-strong2',
	cautionStrong2: 'tw-text-caution-strong2',
	importantStrong2: 'tw-text-important-strong2',
	dangerStrong2: 'tw-text-danger-strong2'
}

export const COMMON_BACKGROUND_COLORS = {
	messageWeak1: 'tw-bg-message-weak1',
	dangerWeak1: 'tw-bg-danger-weak1'
}

/**
 * A color mapping used for visualizing ticket information in the UI.
 *
 * Usage:
 * This variable is utilized in:
 * - `Ticket List` and `Ticket Detail Modal`
 *
 */

export const PRIORITY_PROJECT_TICKET_COLORS = {
	priority: {
		1: COMMON_COLORS.successStrong2, // Low
		2: COMMON_COLORS.cautionStrong2, // Medium
		3: COMMON_COLORS.importantStrong2, // High
		4: COMMON_COLORS.dangerStrong2, // Critical
		default: COMMON_COLORS.secondaryBase
	},
	project: {
		1: COMMON_COLORS.messageBase, // DT Forwarding
		2: COMMON_COLORS.warningBase, // DT Payment
		3: COMMON_COLORS.primaryBase, // Boueki Cloud
		5: COMMON_COLORS.infoBase, // Account Management
		7: COMMON_COLORS.successBase, // Support Center
		8: COMMON_COLORS.importantBase, // Internal Portal
		default: COMMON_COLORS.secondaryBase
	},
	ticketType: {
		1: COMMON_COLORS.dangerStrong1, // Bug
		2: COMMON_COLORS.infoStrong1, // Feature Request
		3: COMMON_COLORS.successStrong1, // Support
		5: COMMON_COLORS.importantStrong1, // General Inquiry
		default: COMMON_COLORS.secondaryBase
	}
}

export const ARTICLE_LANGUAGE_BACKGROUND_COLORS = {
	[Language.JA]: COMMON_BACKGROUND_COLORS.dangerWeak1,
	[Language.EN]: COMMON_BACKGROUND_COLORS.messageWeak1
}
