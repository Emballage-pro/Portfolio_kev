import { useSyncExternalStore } from 'react';
import type { PaletteName } from '../scene/palettes';

/** Teinte du fond choisie dans la page (partagée entre la scène et le sélecteur). */
let current: PaletteName = 'rose';
const listeners = new Set<() => void>();
export const tint = {
  get: () => current,
  set(n: PaletteName) { current = n; listeners.forEach((l) => l()); },
  subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l); }; },
};
export const useTint = () => useSyncExternalStore(tint.subscribe, tint.get, tint.get);
