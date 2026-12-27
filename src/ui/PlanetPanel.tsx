import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import type { Platform } from '../data/platforms';
import { PLATFORM_LOGOS } from '../data/logos';
import { useT } from '../i18n';
import { live, selection } from '../state/selection';
import { fmt } from './format';

const W = 360;

/** Panneau d'informations flottant, accroché à la planète sélectionnée. */
export function PlanetPanel({ platform, compact }: { platform: Platform | null; compact: boolean }) {
  const t = useT();
  const text = platform && t.ctf.platforms[platform.id];
  const box = useRef<HTMLDivElement>(null);
  const line = useRef<SVGLineElement>(null);
  const [h, setH] = useState(420);

  // suit la planète à chaque image, sans re-rendu React
  useEffect(() => {
    if (!platform || compact) return;
    let raf = 0;
    const tick = () => {
      const el = box.current;
      if (el) {
        const { x, y, r, visible } = live.screen;
        const vw = window.innerWidth, vh = window.innerHeight;
        const right = x < vw * 0.58;
        const gap = Math.max(r, 12) + 56;
        let left = right ? x + gap : x - gap - W;
        left = Math.min(Math.max(left, 24), vw - W - 24);
        const top = Math.min(Math.max(y - h * 0.38, 96), vh - h - 72);
        el.style.transform = `translate3d(${left}px, ${top}px, 0)`;
        if (line.current) {
          const ax = right ? left : left + W;
          const ay = Math.min(Math.max(y, top + 28), top + h - 28);
          const dx = ax - x, dy = ay - y, len = Math.hypot(dx, dy) || 1;
          line.current.setAttribute('x1', String(x + (dx / len) * (Math.max(r, 8) + 8)));
          line.current.setAttribute('y1', String(y + (dy / len) * (Math.max(r, 8) + 8)));
          line.current.setAttribute('x2', String(ax));
          line.current.setAttribute('y2', String(ay));
          line.current.style.opacity = visible ? '1' : '0';
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [platform, compact, h]);

  useEffect(() => {
    if (!box.current) return;
    const ro = new ResizeObserver(([e]) => setH(e.contentRect.height));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, [platform]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') selection.close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <AnimatePresence>
      {platform && text && (
        <>
          {!compact && (
            <motion.svg key="link" className="panel-link" aria-hidden="true"
              initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.9, duration: 0.5 } }} exit={{ opacity: 0, transition: { duration: 0.15 } }}>
              <line ref={line} stroke={platform.planetColor} strokeWidth="1" strokeDasharray="2 5" />
            </motion.svg>
          )}
          <motion.aside
            key={platform.id}
            ref={box}
            className={`panel${compact ? ' is-sheet' : ''}`}
            role="dialog"
            aria-labelledby="panel-title"
            style={{ ['--accent' as string]: platform.planetColor, width: compact ? undefined : W }}
            initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)', transition: { delay: compact ? 0.1 : 0.75, duration: 0.6, ease: [0.22, 1, 0.36, 1] } }}
            exit={{ opacity: 0, transition: { duration: 0.18 } }}
          >
            <span className="corner tl" /><span className="corner br" />
            <motion.div initial="hide" animate="show" variants={{ show: { transition: { staggerChildren: 0.06, delayChildren: compact ? 0.2 : 0.95 } } }}>
              <Row className="panel-head">
                <div className="mark logo" aria-hidden="true" style={{ ['--brand' as string]: platform.planetColor }}>
                  {PLATFORM_LOGOS[platform.id]
                    ? <svg viewBox="0 0 24 24" width="22" height="22"><path d={PLATFORM_LOGOS[platform.id]} fill="currentColor" /></svg>
                    : <span>{platform.platformName.slice(0, 2)}</span>}
                </div>
                <div>
                  <p className="eyebrow">{platform.code} · {t.ctf.panelKind}</p>
                  <h2 id="panel-title">{platform.platformName}</h2>
                </div>
                <button className="close" onClick={() => selection.close()} aria-label={t.ctf.close}>
                  <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.2" /></svg>
                </button>
              </Row>
              <Row><p className="desc">{text.text}</p></Row>
              <Row>
                <dl className="stats">
                  {platform.stats.map((st) => <Stat key={st.key} label={t.ctf.stats[st.key]} value={fmt(st.value, t)} />)}
                </dl>
              </Row>
              {platform.progress !== null && <Row className="progress">
                <div className="progress-head"><span>{t.ctf.progress}</span><span>{`${Math.round((platform.progress ?? 0) * 100)} %`}</span></div>
                <div className="track"><motion.span className="fill" initial={{ scaleX: 0 }} animate={{ scaleX: platform.progress ?? 0, transition: { delay: 1.2, duration: 1, ease: [0.22, 1, 0.36, 1] } }} /></div>
              </Row>}
              <Row>
                <p className="label">{text.list}</p>
                <ul className="chips">
                  {text.chips.map((c) => <li key={c}>{c}</li>)}
                </ul>
              </Row>
              <Row className="panel-foot">
                <span className={`note${platform.liveAt ? ' is-live' : ''}`}>
                  {platform.liveAt
                    ? `${t.ctf.live} · ${new Date(platform.liveAt).toLocaleString(t.locale, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}`
                    : t.ctf.snapshot}
                </span>
                {platform.profileUrl && <a className="cta" href={platform.profileUrl} target="_blank" rel="noreferrer">{t.ctf.profile} <span aria-hidden="true">↗</span></a>}
              </Row>
            </motion.div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function Row({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={{ hide: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } } }}>
      {children}
    </motion.div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return <div className="stat"><dt>{label}</dt><dd className={value === '—' ? 'is-empty' : ''}>{value}</dd></div>;
}
