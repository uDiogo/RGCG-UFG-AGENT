import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
    plugins: [react()],
    server: {
        host: '0.0.0.0',
        port: 5173,
        strictPort: true,
        // Corrige problemas de mapeamento de volume no Docker do Windows
        watch: {
            usePolling: true,
        },
        // Proxy: redireciona /api para o serviço langflow dentro do Docker
        proxy: {
            '/api': {
                target: 'http://langflow:7860',
                changeOrigin: true,
            },
        },
    },
})