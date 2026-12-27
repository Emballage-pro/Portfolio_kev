import { href, ROUTES } from '../router';
import { useT } from '../i18n';

/** Pied de page des pages à défilement (Accueil, Projets, Passion). */
export function SiteFooter() {
  const t = useT();
  return (
    <footer className="page-footer">
      <span>© 2026 Kevin SABERT</span>
      <nav aria-label={t.nav.footer}>
        {ROUTES.map((r) => <a key={r} href={href(r)}>{t.nav[r]}</a>)}
      </nav>
      <a href="#" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{t.nav.top} ↑</a>
    </footer>
  );
}
