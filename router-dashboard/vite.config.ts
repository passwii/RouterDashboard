import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/rest': {
        target: 'http://192.168.100.1',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/rest/, '/rest'),
      },
    },
  },
})
