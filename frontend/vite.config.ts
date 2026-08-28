import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  preview: {
    // Railway проксирует запросы через собственный домен, поэтому разрешаем любой host.
    allowedHosts: true,
  },
})
