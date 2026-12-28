import { useEffect, useRef, type ReactNode } from 'react';
import { href, ROUTES, type Route } from '../router';
import { LANGS, setLang, useLang, useT } from '../i18n';

const icons: Record<Route, ReactNode> = {
  home: <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><circle cx="7" cy="7" r="2.2" /><ellipse cx="7" cy="7" rx="6.2" ry="2.4" /></svg>,
  projects: <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><rect x="1.5" y="1.5" width="4.5" height="4.5" /><rect x="8" y="1.5" width="4.5" height="4.5" /><rect x="1.5" y="8" width="11" height="4.5" /></svg>,
  ctf: <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><circle cx="7" cy="7" r="5.6" /><circle cx="7" cy="7" r="1.6" /><path d="M7 .5V3M7 11v2.5M.5 7H3M11 7h2.5" /></svg>,
  passion: <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M7 .8 8.3 5.7 13.2 7 8.3 8.3 7 13.2 5.7 8.3.8 7 5.7 5.7Z" /></svg>,
};

/** Jauge « Profondeur » : part de la page déjà parcourue. Écrit directement dans la page, sans re-rendu React au défilement. */
function DepthGauge() {
  const t = useT();
  const root = useRef<HTMLSpanElement>(null);
  const aria = t.depth.aria;
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const [fill, tick, value] = ['.depth-fill', '.depth-tick', '.depth-value'].map((s) => el.querySelector<HTMLElement>(s)!);
    let max = 0, raf = 0, shown = -1;
    const draw = () => {
      raf = 0;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      fill.style.transform = `scaleX(${p})`;
      tick.style.transform = `translateX(${p * 96}px)`;
      const pct = Math.max(1, Math.round(p * 100));
      if (pct === shown) return;
      shown = pct;
      value.textContent = `${String(pct).padStart(3, '0')} %`;
      el.setAttribute('aria-label', `${aria} : ${pct} %`);
    };
    const queue = () => { raf ||= requestAnimationFrame(draw); };
    // la hauteur de page n'est mesurée que lorsqu'elle change, jamais pendant le défilement
    const measure = () => { max = document.documentElement.scrollHeight - window.innerHeight; queue(); };
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); cancelAnimationFrame(raf); window.removeEventListener('scroll', queue); window.removeEventListener('resize', measure); };
  }, [aria]);
  return (
    <span className="depth" role="img" ref={root}>
      <span className="depth-label">{t.depth.label}</span>
      <span className="depth-track"><span className="depth-fill" /><span className="depth-tick" /></span>
      <span className="depth-value">001 %</span>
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
