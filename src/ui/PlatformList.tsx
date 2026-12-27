import type { Platform } from '../data/platforms';
import { useT } from '../i18n';
import { selection, useSelection } from '../state/selection';

/** Liste accessible (clavier, lecteur d'écran) qui pilote aussi la sélection dans la scène. */
export function PlatformList({ platforms }: { platforms: Platform[] }) {
  const t = useT();
  const { selectedId } = useSelection();
  return (
    <ul className="platform-list" aria-label={t.ctf.platformsAria}>
      {platforms.map((p, i) => (
        <li key={p.id}>
          <button
            aria-pressed={selectedId === p.id}
            style={{ ['--accent' as string]: p.planetColor }}
            onClick={() => selection.select(p.id)}
            onMouseEnter={() => selection.hover(p.id)}
            onMouseLeave={() => selection.hover(null)}
            onFocus={() => selection.hover(p.id)}
            onBlur={() => selection.hover(null)}
          >
            <span className="dot" aria-hidden="true" />
            <span className="orbit-n">{t.ctf.orbit} {['I', 'II', 'III', 'IV', 'V'][i]}</span>
            <span className="name">{p.platformName}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
