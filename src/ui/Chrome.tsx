import { useEffect, useState, type ReactNode } from 'react';
import { href, ROUTES, type Route } from '../router';
import { LANGS, setLang, useLang, useT } from '../i18n';

const icons: Record<Route, ReactNode> = {
  home: <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><circle cx="7" cy="7" r="2.2" /><ellipse cx="7" cy="7" rx="6.2" ry="2.4" /></svg>,
  projects: <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><rect x="1.5" y="1.5" width="4.5" height="4.5" /><rect x="8" y="1.5" width="4.5" height="4.5" /><rect x="1.5" y="8" width="11" height="4.5" /></svg>,
  ctf: <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><circle cx="7" cy="7" r="5.6" /><circle cx="7" cy="7" r="1.6" /><path d="M7 .5V3M7 11v2.5M.5 7H3M11 7h2.5" /></svg>,
  passion: <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M7 .8 8.3 5.7 13.2 7 8.3 8.3 7 13.2 5.7 8.3.8 7 5.7 5.7Z" /></svg>,
};

/** Jauge « Profondeur » : part de la page déjà parcourue. */
function DepthGauge() {
  const t = useT();
  const [p, setP] = useState(0);
  useEffect(() => {
    const on = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setP(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); };
  }, []);
  const pct = Math.max(1, Math.round(p * 100));
  return (
    <span className="depth" role="img" aria-label={`${t.depth.aria} : ${pct} %`}>
      <span className="depth-label">{t.depth.label}</span>
      <span className="depth-track"><span className="depth-fill" style={{ transform: `scaleX(${p})` }} /><span className="depth-tick" style={{ left: `${p * 100}%` }} /></span>
      <span className="depth-value">{String(pct).padStart(3, '0')} %</span>
    </span>
  );
}

/** Choix de la langue : appliqué tout de suite et mémorisé pour la prochaine visite. */
function LangSwitch() {
  const lang = useLang();
  const t = useT();
  return (
    <div className="lang-switch" role="group" aria-label={t.nav.language}>
      {LANGS.map((l) => (
        <button key={l.code} type="button" lang={l.code} title={l.name} aria-label={l.name} aria-pressed={l.code === lang} onClick={() => setLang(l.code)}>{l.code}</button>
      ))}
    </div>
  );
}

export function Header({ route, meta }: { route: Route; meta?: ReactNode }) {
  const t = useT();
  return (
    <header className={`site-header route-${route}`}>
      <a className="brand" href={href('home')}><span className="brand-mark" aria-hidden="true" />KS</a>
      <span className="header-meta">{meta ?? <DepthGauge />}</span>
      <div className="header-end">
        <nav aria-label={t.nav.main}>
          {ROUTES.map((r) => (
            <a key={r} href={href(r)} aria-label={t.nav[r]} aria-current={r === route ? 'page' : undefined}>{icons[r]}<span>{t.nav[r]}</span></a>
          ))}
        </nav>
        <LangSwitch />
      </div>
    </header>
  );
}

export function Footer({ synced }: { synced: boolean }) {
  const t = useT();
  return (
    <footer className="site-footer">
      <span>© 2026 Kevin SABERT</span>
      <span className="hint">{t.ctf.hint}</span>
      <span>{synced ? t.ctf.syncLive : t.ctf.syncOff}</span>
    </footer>
  );
}
