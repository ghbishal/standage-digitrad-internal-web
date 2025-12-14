import { isKana } from 'wanakana'
import * as _yup from 'yup'
import { REGEX } from '@/utilities'

// ** Validate Email
export const validateEmail = (email: string) => {
	return String(email).toLowerCase().match(REGEX.EMAIL)
}

declare module 'yup' {
	interface StringSchema {
		furigana(msg?: string): this
	}
}

_yup.addMethod(_yup.string, 'furigana', function (errorMessage) {
	// eslint-disable-next-line no-invalid-this, @typescript-eslint/no-invalid-this
	return this.test('furigana', errorMessage, function (value) {
		// eslint-disable-next-line no-invalid-this, @typescript-eslint/no-invalid-this
		const { path, createError } = this
		return !value || isKana(value) || createError({ path, message: errorMessage })
	})
})

export const yup = _yup
