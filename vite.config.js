import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import crypto from 'node:crypto'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const rawPassword = env.VITE_ADMIN_PASSWORD || ''
  const adminPasswordHash = rawPassword
    ? crypto.createHash('sha256').update(rawPassword).digest('hex')
    : ''

  return {
    plugins: [react(), tailwindcss()],
    assetsInclude: ['**/*.glb', '**/*.gltf'],
    define: {
      __ADMIN_PASSWORD_HASH__: JSON.stringify(adminPasswordHash),
    },
  }
})
