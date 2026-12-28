import type { Position } from './chess.ts';
import { analyse } from './chessEngine.ts';

/** Fait réfléchir l'adversaire hors du fil d'affichage, pour que la page reste fluide. */
self.onmessage = (e: MessageEvent<{ id: number; position: Position; ms: number }>) => {
  const { id, position, ms } = e.data;
  self.postMessage({ id, analysis: analyse(position, ms) });
};
