import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    server: {
        host: '127.0.0.1',
        port: 5173,
        watch: {
            usePolling: true,
            interval: 1000,
            ignored: ['**/node_modules/**', '**/.git/**', '**/dist/**']
        },
        proxy: {
            '/auth':         { target: 'http://127.0.0.1:3001', changeOrigin: true },
            '/user':         { target: 'http://127.0.0.1:3001', changeOrigin: true },
            '/service':      { target: 'http://127.0.0.1:3001', changeOrigin: true },
            '/usersservice': { target: 'http://127.0.0.1:3001', changeOrigin: true }
        }
    }
});