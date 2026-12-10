import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import executeHandler from './api/execute.js';

function localExecuteProxy() {
  return {
    name: 'local-execute-proxy',
    configureServer(server) {
      const env = loadEnv('development', process.cwd(), '');
      Object.assign(process.env, env);

      server.middlewares.use('/api/execute', async (req, res) => {
        await executeHandler(req, res);
      });
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react(), localExecuteProxy()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
        },
      },
    },
  },
});
