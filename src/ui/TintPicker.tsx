import { PALETTES, type PaletteName } from '../scene/palettes';
import { useT } from '../i18n';
import { tint, useTint } from '../state/tint';

/** Sélecteur de teinte du fond : utile pendant la phase de choix, à retirer ensuite. */
export function TintPicker() {
  const t = useT();
  const current = useTint();
  return (
    <div className="tint-picker" role="radiogroup" aria-label={t.ctf.tintAria}>
      <span className="tint-label">{t.ctf.tint}</span>
      {(Object.keys(PALETTES) as PaletteName[]).map((k) => (
        <button key={k} type="button" role="radio" aria-checked={current === k} title={t.ctf.tints[k]}
          onClick={() => tint.set(k)} style={{ ['--sw' as string]: PALETTES[k].swatch }}>
          <span className="sr-only">{t.ctf.tints[k]}</span>
        </button>
      ))}
      <span className="tint-name" aria-hidden="true">{t.ctf.tints[current]}</span>
    </div>
  );
}
