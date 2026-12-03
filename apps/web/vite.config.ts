import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

// O .env fica na raiz do repositório (compartilhado com a API)
const envDir = path.resolve(__dirname, '../..');

export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, envDir, ''), ...process.env };
  // URL pública do site (usada nas tags Open Graph, que precisam de URL absoluta).
  const siteUrl = (env.SITE_URL || 'https://exemplo.org').replace(/\/$/, '');

  return {
    envDir,
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'inject-site-url',
        transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', siteUrl),
      },
    ],
    server: {
      port: 5173,
      // Em desenvolvimento, /api é repassado para a API Node
      proxy: { '/api': { target: env.API_PROXY_TARGET || 'http://localhost:3000', changeOrigin: false } },
      // Dentro do Docker (principalmente no Windows/macOS) os eventos de arquivo
      // nem sempre chegam ao container; o polling garante o hot reload.
      watch: env.WATCH_POLLING === 'true' ? { usePolling: true, interval: 300 } : undefined,
    },
    build: {
      // Imagens nunca viram base64 dentro do JS: são servidas como arquivos originais
      assetsInlineLimit: 0,
    },
  };
});
