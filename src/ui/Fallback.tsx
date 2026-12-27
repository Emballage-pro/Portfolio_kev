import type { Platform } from '../data/platforms';
import { useT } from '../i18n';
import { selection, useSelection } from '../state/selection';

/** Alternative sans WebGL : le même système, dessiné en SVG statique. */
export function Fallback({ platforms }: { platforms: Platform[] }) {
  const t = useT();
  const { selectedId } = useSelection();
  return (
    <div className="fallback" role="group" aria-label={t.ctf.fallbackAria}>
      <svg viewBox="-140 -60 280 120" aria-hidden="true">
        {platforms.map((p) => (
          <ellipse key={p.id} cx="0" cy="0" rx={p.orbitalRadius * 10} ry={p.orbitalRadius * 3} fill="none" stroke="#1C2230" />
        ))}
        <circle r="6" fill="none" stroke="#FFB867" strokeWidth="1.5" />
        <circle r="5" fill="#000" />
      </svg>
      {platforms.map((p, i) => {
        const a = p.orbitalPhase;
        const x = 50 + (Math.cos(a) * p.orbitalRadius * 10) / 2.8;
        const y = 50 + (Math.sin(a) * p.orbitalRadius * 3) / 1.2;
        return (
          <button key={p.id} className="fallback-planet" aria-pressed={selectedId === p.id}
            style={{ left: `${x}%`, top: `${y}%`, width: 18 + p.planetRadius * 22, background: `radial-gradient(circle at 35% 30%, ${p.planetPalette[2]}, ${p.planetPalette[1]} 45%, ${p.planetPalette[0]})` }}
            onClick={() => selection.select(p.id)} aria-label={`${p.platformName}, ${t.ctf.orbit.toLowerCase()} ${i + 1}`} />
        );
      })}
    </div>
  );
}
