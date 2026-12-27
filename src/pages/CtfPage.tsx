import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { platforms as initial, loadPlatforms, type Platform } from '../data/platforms';
import { detectQuality, hasWebGL, prefersReducedMotion } from '../lib/quality';
import { useT } from '../i18n';
import { useSelection } from '../state/selection';
import { Footer, Header } from '../ui/Chrome';
import { Fallback } from '../ui/Fallback';
import { PlanetPanel } from '../ui/PlanetPanel';
import { PlatformList } from '../ui/PlatformList';
import { TintPicker } from '../ui/TintPicker';

const CosmicScene = lazy(() => import('../scene/CosmicScene').then((m) => ({ default: m.CosmicScene })));

function useCompact() {
  const [c, setC] = useState(() => window.innerWidth < 760);
  useEffect(() => {
    const on = () => setC(window.innerWidth < 760);
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return c;
}

export function CtfPage() {
  const t = useT();
  const [platforms, setPlatforms] = useState<Platform[]>(initial);
  useEffect(() => {
    const ctl = new AbortController();
    loadPlatforms(ctl.signal).then((p) => { if (!ctl.signal.aborted) setPlatforms(p); });
    return () => ctl.abort();
  }, []);
  const webgl = useMemo(hasWebGL, []);
  const quality = useMemo(detectQuality, []);
  const reduced = useMemo(prefersReducedMotion, []);
  const compact = useCompact();
  const { selectedId } = useSelection();
  const selected = platforms.find((p) => p.id === selectedId) ?? null;

  return (
    <div className={`page ctf-page${selected ? ' has-selection' : ''}`}>
      <div className="stage">
        {webgl ? (
          <Suspense fallback={<div className="loading">{t.ctf.loading}</div>}>
            <CosmicScene platforms={platforms} quality={quality} reduced={reduced} compact={compact} />
          </Suspense>
        ) : (
          <Fallback platforms={platforms} />
        )}
      </div>
      <Header route="ctf" meta={t.ctf.meta} />
      <section className="intro" aria-labelledby="page-title">
        <p className="eyebrow">{t.ctf.eyebrow}</p>
        <h1 id="page-title">{t.ctf.title[0]}<em>{t.ctf.title[1]}</em>{t.ctf.title[2]}</h1>
        <p className="lede">{t.ctf.lede}</p>
      </section>
      <nav className="orbit-nav" aria-label={t.ctf.orbits}>
        <p className="eyebrow">{t.ctf.orbits}</p>
        <PlatformList platforms={platforms} />
      </nav>
      {webgl && <TintPicker />}
      <PlanetPanel platform={selected} compact={compact} />
      <Footer synced={platforms.some((p) => p.liveAt)} />
    </div>
  );
}
