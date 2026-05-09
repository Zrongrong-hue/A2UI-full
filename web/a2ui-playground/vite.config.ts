import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      'a2ui-react': path.resolve(__dirname, '../../packages/a2ui-react/src'),
      'a2ui-core': path.resolve(__dirname, '../../packages/a2ui-core'),
      '@packages/a2ui-react': path.resolve(__dirname, '../../packages/a2ui-react/src'),
      '@packages/a2ui-core': path.resolve(__dirname, '../../packages/a2ui-core'),
    },
    extensions: ['.ts', '.tsx', '.js', '.jsx'],
  },
  server: {
    port: 3000,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
})
