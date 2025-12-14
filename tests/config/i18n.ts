import i18next, { i18n, InitOptions, Module, NewableModule, Newable } from 'i18next'
let storedI18n: i18n | undefined

export type I18nPlaywrightOptions = {
	plugins?: (Module | NewableModule<Module> | Newable<Module>)[]
	options?: InitOptions
	cache?: boolean
	auto?: boolean
}

export async function initI18n({
	plugins,
	options,
	cache
}: Required<Pick<I18nPlaywrightOptions, 'plugins' | 'options' | 'cache'>>): Promise<i18n> {
	if (!cache || !storedI18n || !storedI18n.isInitialized) {
		const i18n = plugins.reduce((i18n, plugin) => (i18n = i18n.use(plugin)), i18next.createInstance())
		await i18n.init(options)
		storedI18n = i18n as i18n
	}
	return storedI18n
}
