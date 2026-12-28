/**
 * Petit adversaire : recherche alpha-bêta limitée en temps, évaluation par matériel et placement des pièces.
 * Il joue correctement sans prétendre au niveau d'un vrai moteur ; la barre d'évaluation du site vient aussi d'ici.
 */
import { B, inCheck, K, legalMoves, N, P, play, pseudoMoves, Q, R, type Move, type Position } from './chess.ts';

const VALUE = [0, 100, 320, 330, 500, 900, 0];
const MATE = 100000;

/** Bonus de placement vus du côté blanc, de a8 à h1 (tables simplifiées de T. Michniewski). */
const table = (rows: string) => rows.trim().split(/\s+/).map(Number);
const PLACE: Record<number, number[]> = {
  [P]: table(`0 0 0 0 0 0 0 0  50 50 50 50 50 50 50 50  10 10 20 30 30 20 10 10  5 5 10 25 25 10 5 5
    0 0 0 20 20 0 0 0  5 -5 -10 0 0 -10 -5 5  5 10 10 -20 -20 10 10 5  0 0 0 0 0 0 0 0`),
  [N]: table(`-50 -40 -30 -30 -30 -30 -40 -50  -40 -20 0 0 0 0 -20 -40  -30 0 10 15 15 10 0 -30  -30 5 15 20 20 15 5 -30
    -30 0 15 20 20 15 0 -30  -30 5 10 15 15 10 5 -30  -40 -20 0 5 5 0 -20 -40  -50 -40 -30 -30 -30 -30 -40 -50`),
  [B]: table(`-20 -10 -10 -10 -10 -10 -10 -20  -10 0 0 0 0 0 0 -10  -10 0 5 10 10 5 0 -10  -10 5 5 10 10 5 5 -10
    -10 0 10 10 10 10 0 -10  -10 10 10 10 10 10 10 -10  -10 5 0 0 0 0 5 -10  -20 -10 -10 -10 -10 -10 -10 -20`),
  [R]: table(`0 0 0 0 0 0 0 0  5 10 10 10 10 10 10 5  -5 0 0 0 0 0 0 -5  -5 0 0 0 0 0 0 -5
    -5 0 0 0 0 0 0 -5  -5 0 0 0 0 0 0 -5  -5 0 0 0 0 0 0 -5  0 0 0 5 5 0 0 0`),
  [Q]: table(`-20 -10 -10 -5 -5 -10 -10 -20  -10 0 0 0 0 0 0 -10  -10 0 5 5 5 5 0 -10  -5 0 5 5 5 5 0 -5
    0 0 5 5 5 5 0 -5  -10 5 5 5 5 5 0 -10  -10 0 5 0 0 0 0 -10  -20 -10 -10 -5 -5 -10 -10 -20`),
  [K]: table(`-30 -40 -40 -50 -50 -40 -40 -30  -30 -40 -40 -50 -50 -40 -40 -30  -30 -40 -40 -50 -50 -40 -40 -30  -30 -40 -40 -50 -50 -40 -40 -30
    -20 -30 -30 -40 -40 -30 -30 -20  -10 -20 -20 -20 -20 -20 -20 -10  20 20 0 0 0 0 20 20  20 30 10 0 0 10 30 20`),
};
/** En finale, le roi doit au contraire venir au centre. */
const KING_END = table(`-50 -40 -30 -20 -20 -30 -40 -50  -30 -20 -10 0 0 -10 -20 -30  -30 -10 20 30 30 20 -10 -30  -30 -10 30 40 40 30 -10 -30
  -30 -10 30 40 40 30 -10 -30  -30 -10 20 30 30 20 -10 -30  -30 -30 0 0 0 0 -30 -30  -50 -30 -30 -30 -30 -30 -30 -50`);

/** Score en centièmes de pion, du point de vue du camp au trait. */
function evaluate({ board, turn }: Position): number {
  let score = 0, force = 0, white = 0, black = 0;
  for (let s = 0; s < 64; s++) {
    const v = board[s];
    if (v === 0) continue;
    const type = Math.abs(v), side = v > 0 ? 1 : -1, at = v > 0 ? s : s ^ 56;
    if (type === K) { if (v > 0) white = at; else black = at; continue; }
    if (type !== P) force += VALUE[type];
    score += side * (VALUE[type] + PLACE[type][at]);
  }
  const middle = Math.min(1, force / 5200);
  const king = (at: number) => PLACE[K][at] * middle + KING_END[at] * (1 - middle);
  return Math.round(score + king(white) - king(black)) * turn;
}

const gain = (p: Position, m: Move) =>
  10 * VALUE[Math.abs(p.board[m.to])] - VALUE[Math.abs(p.board[m.from])] / 10 + (m.promo ? VALUE[m.promo] * 10 : 0);
const sorted = (p: Position, moves: Move[]) => moves.map((m) => ({ m, g: gain(p, m) })).sort((a, b) => b.g - a.g).map((x) => x.m);

class Timeout extends Error {}

export interface Analysis { move: Move | null; /** Centièmes de pion, vus des blancs. */ score: number; /** Mat forcé trouvé. */ mate: boolean }

export function analyse(root: Position, ms: number, maxDepth = 12): Analysis {
  const end = performance.now() + ms;
  let nodes = 0;
  const tick = () => { if ((++nodes & 511) === 0 && performance.now() > end) throw new Timeout(); };

  // Au bout de la recherche, on continue les prises pour ne pas s'arrêter au milieu d'un échange.
  const quiet = (p: Position, alpha: number, beta: number): number => {
    tick();
    const stand = evaluate(p);
    if (stand >= beta) return stand;
    let best = stand;
    for (const m of sorted(p, pseudoMoves(p, true))) {
      const next = play(p, m);
      if (inCheck(next, p.turn)) continue;
      const v = -quiet(next, -beta, -Math.max(alpha, best));
      if (v > best) { best = v; if (best >= beta) break; }
    }
    return best;
  };

  const search = (p: Position, depth: number, ply: number, alpha: number, beta: number): number => {
    if (p.half >= 100) return 0;
    const check = inCheck(p);
    if (depth <= 0 && !check) return quiet(p, alpha, beta);
    tick();
    let best = -Infinity;
    for (const m of sorted(p, pseudoMoves(p))) {
      const next = play(p, m);
      if (inCheck(next, p.turn)) continue;
      // un échec ne consomme pas de profondeur, dans une limite raisonnable
      const v = -search(next, depth - (check && ply < 8 ? 0 : 1), ply + 1, -beta, -Math.max(alpha, best));
      if (v > best) { best = v; if (best >= beta) break; }
    }
    if (best === -Infinity) return check ? ply - MATE : 0;
    return best;
  };

  let moves = sorted(root, legalMoves(root));
  if (!moves.length) return { move: null, score: inCheck(root) ? -MATE * root.turn : 0, mate: inCheck(root) };
  let move = moves[0], score = evaluate(root);
  try {
    for (let depth = 1; depth <= maxDepth; depth++) {
      let best = -Infinity, bestMove = moves[0];
      for (const m of moves) {
        const v = -search(play(root, m), depth - 1, 1, -Infinity, -best);
        if (v > best) { best = v; bestMove = m; }
      }
      move = bestMove; score = best;
      moves = [bestMove, ...moves.filter((m) => m !== bestMove)];
      if (Math.abs(score) > MATE - 100) break;
    }
  } catch (e) {
    if (!(e instanceof Timeout)) throw e;
  }
  return { move, score: score * root.turn, mate: Math.abs(score) > MATE - 100 };
}
