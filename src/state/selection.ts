import { useSyncExternalStore } from 'react';
import * as THREE from 'three';

/** Petit store partagé entre la scène 3D et l'interface HTML. */
type State = { selectedId: string | null; hoveredId: string | null };

let state: State = { selectedId: null, hoveredId: null };
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const selection = {
  get: () => state,
  select(id: string | null) {
    state = { ...state, selectedId: state.selectedId === id ? null : id };
    emit();
  },
  close() {
    if (state.selectedId) { state = { ...state, selectedId: null }; emit(); }
  },
  hover(id: string | null) {
    if (state.hoveredId !== id) { state = { ...state, hoveredId: id }; emit(); }
  },
  subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l); }; },
};

export function useSelection() {
  return useSyncExternalStore(selection.subscribe, selection.get, selection.get);
}

/**
 * Positions vivantes, écrites par la scène à chaque image et lues par l'interface
 * (pas de re-rendu React : l'interface met à jour le DOM directement).
 */
export const live = {
  planetWorld: new Map<string, THREE.Vector3>(),
  /** Position à l'écran (px) de la planète sélectionnée, et son rayon apparent. */
  screen: { x: 0, y: 0, r: 0, visible: false },
};
