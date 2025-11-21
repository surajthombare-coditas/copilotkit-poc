import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react()],
    server: {
        host: true, // allow external access
        allowedHosts: true,
        hmr: {
            protocol: "wss",
            host: "localhost"
        },
        headers: {
            "X-Frame-Options": "ALLOWALL",
            "Content-Security-Policy": "frame-ancestors *"
        },
        port: 3001,
        strictPort: true,
    },
    build: {
        outDir: 'dist',
    },
})


