import type { Config } from '@react-router/dev/config'

const basePath = process.env.BASE_PATH?.replace(/\/$/, '') ?? ''

export default {
  basename: basePath ? `${basePath}/` : '/',
  ssr: false,
  future: {
    v8_middleware: true,
    v8_splitRouteModules: true,
    v8_viteEnvironmentApi: true,
    v8_passThroughRequests: true,
    v8_trailingSlashAwareDataRequests: true,
  },
} satisfies Config
