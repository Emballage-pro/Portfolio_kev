import { useSyncExternalStore } from 'react';
import { fr, type Dict } from './fr';
import { en } from './en';
import { hu } from './hu';

export type { Dict, Title } from './fr';
export type Lang = 'fr' | 'en' | 'hu';

export const LANGS: { code: Lang; name: string }[] = [
  { code: 'fr', name: 'Français' },
  { code: 'en', name: 'English' },
  { code: 'hu', name: 'Magyar' },
];

const DICTS: Record<Lang, Dict> = { fr, en, hu };
const KEY = 'lang';

/** Langue mémorisée lors d'une visite précédente ; français par défaut. */
function initial(): Lang {
  try {
    const saved = window.localStorage.getItem(KEY);
    if (saved && saved in DICTS) return saved as Lang;
  } catch { /* stockage indisponible (navigation privée, page intégrée) */ }
  return 'fr';
}

let current: Lang = initial();
const listeners = new Set<() => void>();
document.documentElement.lang = current;

export function setLang(lang: Lang) {
  if (lang === current) return;
  current = lang;
  document.documentElement.lang = lang;
  try { window.localStorage.setItem(KEY, lang); } catch { /* idem : le choix vaut pour cette visite */ }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export const useLang = () => useSyncExternalStore(subscribe, () => current, () => current);
/** Dictionnaire de la langue active. */
export const useT = (): Dict => DICTS[useLang()];
