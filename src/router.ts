import { useSyncExternalStore } from 'react';

export type Route = 'home' | 'projects' | 'ctf' | 'passion';
export const ROUTES: Route[] = ['home', 'projects', 'ctf', 'passion'];

/** Routage par ancre (#/projects…) : une seule page HTML, utilisable sur n'importe quel hébergement statique. */
function read(): Route {
  const h = window.location.hash.replace(/^#\/?/, '').split(/[/?#]/)[0];
  return (ROUTES as string[]).includes(h) ? (h as Route) : 'home';
}

function subscribe(cb: () => void) {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
}

export function useRoute() {
  return useSyncExternalStore(subscribe, read, () => 'home' as Route);
}

/** Lien vers une page, avec un détail facultatif : href('projects', 'homelab') ouvre la fiche Homelab. */
export const href = (r: Route, detail?: string) => (r === 'home' ? '#/' : `#/${r}${detail ? `/${detail}` : ''}`);
export const routeDetail = () => window.location.hash.split('/')[2] ?? '';

/** Les adresses de l'ancien site (/projects, /ctf, /passion, /skills) mènent à la page équivalente. */
export function adoptOldPath() {
  const [first] = window.location.pathname.split('/').filter(Boolean);
  const target = first === 'skills' ? 'home' : (ROUTES as string[]).includes(first) ? (first as Route) : null;
  if (target && !window.location.hash) window.history.replaceState(null, '', `/${href(target)}`);
}
