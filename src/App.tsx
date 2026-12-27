import { lazy, Suspense, useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useRoute, type Route } from './router';
import { useT } from './i18n';
import { HomePage } from './pages/HomePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { PassionPage } from './pages/PassionPage';

// La page CTF embarque Three.js : elle n'est chargée qu'à la première visite.
const CtfPage = lazy(() => import('./pages/CtfPage').then((m) => ({ default: m.CtfPage })));

function Page({ route }: { route: Route }) {
  const t = useT();
  switch (route) {
    case 'projects': return <ProjectsPage />;
    case 'passion': return <PassionPage />;
    case 'ctf': return <Suspense fallback={<div className="loading page">{t.ctf.loading}</div>}><CtfPage /></Suspense>;
    default: return <HomePage />;
  }
}

export function App() {
  const route = useRoute();
  const reduce = useReducedMotion();
  const title = useT().titles[route];

  useEffect(() => {
    document.title = title;
    document.documentElement.dataset.route = route;
  }, [route, title]);

  return (
    <AnimatePresence mode="wait" initial={false} onExitComplete={() => window.scrollTo(0, 0)}>
      <motion.div
        key={route}
        className="route"
        initial={reduce ? { opacity: 0 } : { opacity: 0, filter: 'blur(10px)', scale: 0.985 }}
        // filter/transform retirés à la fin : sinon les éléments « fixed » (en-tête, scène) seraient piégés dans ce conteneur
        animate={{ opacity: 1, filter: 'blur(0px)', scale: 1, transitionEnd: { filter: 'none', transform: 'none' } }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, filter: 'blur(8px)', scale: 1.01 }}
        transition={{ duration: reduce ? 0.15 : 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <Page route={route} />
      </motion.div>
    </AnimatePresence>
  );
}
