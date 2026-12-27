import { defineConfig, loadEnv, type Connect, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** Sert api/root-me.js pendant `npm run dev` et `npm run preview`. La clé se lit dans .env.local, côté serveur seulement. */
function localApi(mode: string): Plugin {
  const handler: Connect.NextHandleFunction = async (_req, res) => {
    Object.assign(process.env, loadEnv(mode, process.cwd(), 'ROOTME_'));
    const { GET } = await import('./api/root-me.js');
    const out: Response = await GET();
    res.writeHead(out.status, Object.fromEntries(out.headers));
    res.end(await out.text());
  };
  return {
    name: 'local-api',
    configureServer: (s) => { s.middlewares.use('/api/root-me', handler); },
    configurePreviewServer: (s) => { s.middlewares.use('/api/root-me', handler); },
  };
}

export default defineConfig(({ mode }) => ({
  // Chemins relatifs partout, sauf sur Vercel où le site est à la racine du domaine.
  base: process.env.VERCEL ? '/' : './',
  plugins: [react(), localApi(mode)],
  build: { chunkSizeWarningLimit: 1600 },
}));
