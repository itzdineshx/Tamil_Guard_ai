import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { handleAnalyze } from './server/moderate.mjs';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), 'OPENROUTER_');
    return {
      server: { port: 3000, host: '127.0.0.1' },
      plugins: [react(), {
        name: 'moderation-api',
        configureServer(server) {
          server.middlewares.use('/api/analyze', (req, res) => {
            void handleAnalyze(req, res, { apiKey: env.OPENROUTER_API_KEY, model: env.OPENROUTER_MODEL });
          });
        },
      }],
    };
});
