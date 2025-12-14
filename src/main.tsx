// ** polyfills import
import 'core-js/stable'
import 'regenerator-runtime/runtime'

import { I18nextProvider } from 'react-i18next'
import { StrictMode } from 'react'
import ReactDOM from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { RecoilRoot } from 'recoil'
import RecoilNexus from 'recoil-nexus'
import { RouterProvider } from 'react-router-dom'
import { router } from './router'
// ** Locale
import i18n from './i18n'
// ** Style
import './index.css'

export const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			refetchOnWindowFocus: false,
			staleTime: 5 * (60 * 1000), // 5 mins
			gcTime: 10 * (60 * 1000) // 10 mins
		}
	}
})

ReactDOM.createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<RecoilRoot>
			<RecoilNexus />
			<QueryClientProvider client={queryClient}>
				<ReactQueryDevtools initialIsOpen={false} />
				<I18nextProvider i18n={i18n}>
					<RouterProvider router={router} />
				</I18nextProvider>
			</QueryClientProvider>
		</RecoilRoot>
	</StrictMode>
)
