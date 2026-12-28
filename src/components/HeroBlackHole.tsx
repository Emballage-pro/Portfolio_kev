/*
 * Trou noir de l'accueil, conçu pour rester fluide :
 * - aucun filtre de flou calculé en direct (halos en dégradés ou en images déjà floutées) ;
 * - les dessins sont fixes, seuls l'opacité et la position de petites couches sont animées ;
 * - tout se met en pause quand la section sort de l'écran.
 * Repère de dessin : 1440 × 900, centre de l'objet en (960, 400).
 */
import { useEffect, useRef, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import glowBack from '../assets/hero/disk-glow-back.webp';
import glowFront from '../assets/hero/disk-glow-front.webp';

const STARS = [
  [212, 164, 1], [388, 96, 0.8], [1312, 148, 1.2], [1188, 702, 0.9],
  [702, 122, 0.7], [1366, 560, 1], [548, 640, 0.8], [1040, 806, 0.7],
];
const pct = (v: number, total: number) => `${(v / total) * 100}%`;

function DiskGradient({ id }: { id: string }) {
  return (
    <linearGradient id={id} x1="0" x2="1">
      <stop offset="0" stopColor="#FF7A45" stopOpacity="0" /><stop offset="0.3" stopColor="#FFB867" /><stop offset="0.55" stopColor="#FFE7C2" /><stop offset="0.8" stopColor="#FFB867" /><stop offset="1" stopColor="#FF7A45" stopOpacity="0" />
    </linearGradient>
  );
}

export function HeroBlackHole({ children }: { children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  // En défilant, l'objet s'éloigne : il rapetisse et s'estompe.
  const scale = useTransform(scrollY, [0, 700], [1, 0.86]);
  const opacity = useTransform(scrollY, [0, 700], [1, 0.25]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle('is-paused', !e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="bh">
      <motion.div className="bh-stage" style={reduce ? undefined : { scale, opacity }}>
        <svg viewBox="0 0 1440 900" aria-hidden="true">
          <defs>
            <radialGradient id="h-neb"><stop offset="0" stopColor="#2A1D6B" stopOpacity="0.55" /><stop offset="0.6" stopColor="#16123A" stopOpacity="0.25" /><stop offset="1" stopColor="#05060A" stopOpacity="0" /></radialGradient>
            {/* profil d'un trait flouté, calculé une fois pour toutes */}
            <radialGradient id="h-halo" gradientUnits="userSpaceOnUse" cx="960" cy="400" r="180">
              {[[0.5667, 0.001], [0.6222, 0.012], [0.6667, 0.054], [0.7, 0.113], [0.7333, 0.174], [0.7667, 0.202], [0.8, 0.174], [0.8333, 0.113], [0.8667, 0.054], [0.9111, 0.012], [0.9667, 0.001], [1, 0]].map(([o, a]) => <stop key={o} offset={o} stopColor="#FFB867" stopOpacity={a} />)}
            </radialGradient>
            <radialGradient id="h-rim" gradientUnits="userSpaceOnUse" cx="960" cy="400" r="140">
              {[[0.8429, 0], [0.8643, 0.012], [0.8786, 0.068], [0.8929, 0.214], [0.9036, 0.346], [0.9143, 0.406], [0.925, 0.346], [0.9357, 0.214], [0.95, 0.068], [0.9643, 0.012], [0.9857, 0]].map(([o, a]) => <stop key={o} offset={o} stopColor="#FFD9A3" stopOpacity={a} />)}
            </radialGradient>
          </defs>
          <circle cx="960" cy="400" r="520" fill="url(#h-neb)" />
          <g fill="none" stroke="#1C2230">
            <ellipse cx="960" cy="400" rx="560" ry="150" />
            <ellipse cx="960" cy="400" rx="440" ry="118" strokeDasharray="2 6" />
            <line x1="960" y1="40" x2="960" y2="860" strokeDasharray="1 7" />
            <line x1="300" y1="400" x2="1440" y2="400" strokeDasharray="1 7" />
          </g>
          <circle cx="960" cy="400" r="180" fill="url(#h-halo)" />
          <circle cx="960" cy="400" r="140" fill="url(#h-rim)" />
          <path d="M1104 268 L1168 204 L1252 204" fill="none" stroke="#8A93A6" />
        </svg>
        <img className="bh-glow bh-glow-back" src={glowBack} alt="" />
        <svg viewBox="0 0 1440 900" aria-hidden="true">
          <defs><DiskGradient id="h-disk" /></defs>
          <ellipse cx="960" cy="400" rx="300" ry="40" fill="none" stroke="url(#h-disk)" strokeWidth="6" />
          <circle cx="960" cy="400" r="118" fill="#000" />
          <path d="M 660 400 A 300 40 0 0 0 1260 400" fill="none" stroke="url(#h-disk)" strokeWidth="7" />
        </svg>
        <img className="bh-glow bh-glow-front" src={glowFront} alt="" />
        {STARS.map(([x, y, r], i) => <i key={i} className="bh-star" style={{ left: pct(x, 1440), top: pct(y, 900), width: r * 2, height: r * 2 }} />)}
        <i className="bh-orbit-x"><i className="bh-orbit-y"><i className="bh-orbit-dot" /></i></i>
        {children}
      </motion.div>
    </div>
  );
}
