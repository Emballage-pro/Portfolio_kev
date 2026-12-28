/**
 * Parties d'échecs montrées sur la page Passion.
 * En ligne, api/chess.js les lit sur Chess.com ; sans serveur ou en cas de panne, la page garde le relevé ci-dessous.
 */
import saved from './games.json';

export const CHESS_USER = 'embalage_longman';
export const CHESS_PROFILE = `https://www.chess.com/member/${CHESS_USER}`;

export type Speed = 'rapid' | 'blitz' | 'bullet' | 'daily';
export interface Game {
  url: string;
  side: 'white' | 'black';
  result: 'win' | 'loss' | 'draw';
  /** Classements au moment de la partie. */
  me: number | null;
  foe: number | null;
  speed: Speed;
  /** AAAA-MM-JJ */
  date: string;
  /** Nom anglais donné par Chess.com ; traduit par data/openings.ts. */
  opening: string | null;
  moves: string[];
}
export interface ChessData { ratings: Partial<Record<Speed, number | null>>; games: Game[]; updatedAt: string }

export const savedChess = saved as ChessData;

export async function loadChess(signal?: AbortSignal): Promise<ChessData> {
  try {
    const res = await fetch('api/chess', { signal, headers: { accept: 'application/json' } });
    if (!res.ok || !res.headers.get('content-type')?.includes('json')) return savedChess;
    const d = (await res.json()) as ChessData;
    return Array.isArray(d?.games) && d.games.length > 0 ? d : savedChess;
  } catch {
    return savedChess;
  }
}
