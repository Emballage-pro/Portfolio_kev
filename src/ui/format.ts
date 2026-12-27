import type { StatValue } from '../data/platforms';
import type { Dict } from '../i18n';

/** Met une statistique en forme dans la langue active ; « — » si elle n'est pas renseignée. */
export function fmt(v: StatValue, t: Dict): string {
  if (v === null || v === '') return '—';
  if (typeof v === 'number') return v.toLocaleString(t.locale);
  if (typeof v === 'object') return t.ctf.top.replace('{n}', String(v.top));
  return v;
}
