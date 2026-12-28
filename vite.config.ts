import { defineConfig, loadEnv, type Connect, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** Sert les fonctions de api/ pendant `npm run dev` et `npm run preview`. La clé Root-Me se lit dans .env.local, côté serveur seulement. */
function localApi(mode: string): Plugin {
  const routes = { '/api/root-me': () => import('./api/root-me.js'), '/api/chess': () => import('./api/chess.js') };
  const handler = (load: () => Promise<{ GET: () => Promise<Response> }>): Connect.NextHandleFunction => async (_req, res) => {
    Object.assign(process.env, loadEnv(mode, process.cwd(), ['ROOTME_', 'CHESS_']));
    const { GET } = await load();
    const out = await GET();
    res.writeHead(out.status, Object.fromEntries(out.headers));
    res.end(await out.text());
  };
  const mount = (use: Connect.Server) => { for (const [path, load] of Object.entries(routes)) use.use(path, handler(load)); };
  return { name: 'local-api', configureServer: (s) => mount(s.middlewares), configurePreviewServer: (s) => mount(s.middlewares) };
}

export default defineConfig(({ mode }) => ({
  // Chemins relatifs partout, sauf sur Vercel où le site est à la racine du domaine.
  base: process.env.VERCEL ? '/' : './',
  plugins: [react(), localApi(mode)],
  build: { chunkSizeWarningLimit: 1600 },
}));
