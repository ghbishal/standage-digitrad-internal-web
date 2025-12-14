import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react-swc'
import tsconfigPaths from 'vite-tsconfig-paths'
import sass from 'sass'
import svgrPlugin from 'vite-plugin-svgr'

const PATH_PREFIX = '/internal'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
	const env = loadEnv(mode, process.cwd())
	return {
		base: PATH_PREFIX,
		envPrefix: 'REACT_APP_',
		plugins: [react(), tsconfigPaths(), svgrPlugin()],
		server: {
			port: Number(env.VITE_FRONTEND_PORT)
		},
		preview: {
			port: Number(env.VITE_FRONTEND_PORT)
		},
		css: {
			devSourcemap: true,
			preprocessorOptions: {
				scss: {
					implementation: sass
				}
			}
		},
		define: {
			'process.env': {
				PATH_PREFIX
			}
		}
	}
})
