/**
 * Règles des échecs, sans dépendance : coups légaux, notation algébrique (SAN) et lecture d'une liste de coups.
 * Cases numérotées de 0 (a8) à 63 (h1), dans l'ordre d'affichage. Pièce > 0 : blanche, < 0 : noire.
 * Vérifié par test/chess.test.ts (nombre de positions connu pour cinq positions de référence).
 */
export const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
export type Side = 1 | -1;
export interface Move { from: number; to: number; promo?: number }
export interface Position {
  board: Int8Array;
  turn: Side;
  /** Droits de roque : 1 = K, 2 = Q, 4 = k, 8 = q. */
  castling: number;
  /** Case de prise en passant, ou -1. */
  ep: number;
  /** Demi-coups depuis la dernière prise ou poussée de pion (règle des 50 coups). */
  half: number;
}

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -';
export const LETTERS = ' PNBRQK';
export const squareName = (s: number) => 'abcdefgh'[s & 7] + (8 - (s >> 3));
export const squareIndex = (name: string) => name.charCodeAt(0) - 97 + (8 - Number(name[1])) * 8;

const DIRS = [[0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]];
const JUMPS = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
const step = (s: number, dx: number, dy: number) => {
  const x = (s & 7) + dx, y = (s >> 3) + dy;
  return x < 0 || x > 7 || y < 0 || y > 7 ? -1 : y * 8 + x;
};
const SQUARES = Array.from({ length: 64 }, (_, s) => s);
const KNIGHT = SQUARES.map((s) => JUMPS.map(([x, y]) => step(s, x, y)).filter((t) => t >= 0));
const KING = SQUARES.map((s) => DIRS.map(([x, y]) => step(s, x, y)).filter((t) => t >= 0));
/** Pour chaque case, huit rayons : quatre droits (tour) puis quatre diagonaux (fou). */
const RAYS = SQUARES.map((s) => DIRS.map(([x, y]) => {
  const ray: number[] = [];
  for (let t = step(s, x, y); t >= 0; t = step(t, x, y)) ray.push(t);
  return ray;
}));
/** Cases depuis lesquelles un pion attaque `s` : [pion blanc, pion noir]. */
const PAWN_FROM = SQUARES.map((s) => [1, -1].map((dy) => [step(s, -1, dy), step(s, 1, dy)].filter((t) => t >= 0)));

export function parseFen(fen: string): Position {
  const [rows, turn, castling, ep, half] = fen.split(' ');
  const board = new Int8Array(64);
  let s = 0;
  for (const c of rows.replace(/\//g, '')) {
    if (c >= '1' && c <= '8') { s += Number(c); continue; }
    const type = LETTERS.indexOf(c.toUpperCase());
    board[s++] = c === c.toUpperCase() ? type : -type;
  }
  return {
    board,
    turn: turn === 'b' ? -1 : 1,
    castling: [...'KQkq'].reduce((m, c, i) => m | (castling.includes(c) ? 1 << i : 0), 0),
    ep: ep && ep !== '-' ? squareIndex(ep) : -1,
    half: Number(half ?? 0) || 0,
  };
}

export function attacked(b: Int8Array, s: number, by: Side): boolean {
  for (const t of PAWN_FROM[s][by === 1 ? 0 : 1]) if (b[t] === P * by) return true;
  for (const t of KNIGHT[s]) if (b[t] === N * by) return true;
  for (const t of KING[s]) if (b[t] === K * by) return true;
  for (let d = 0; d < 8; d++) {
    for (const t of RAYS[s][d]) {
      const p = b[t] * by;
      if (p === 0) continue;
      if (p === Q || p === (d < 4 ? R : B)) return true;
      break;
    }
  }
  return false;
}

export const kingSquare = (b: Int8Array, side: Side) => b.indexOf(K * side);
export const inCheck = (p: Position, side: Side = p.turn) => attacked(p.board, kingSquare(p.board, side), -side as Side);

/** Coins de départ des tours et case du roi : y toucher fait perdre le droit de roque correspondant. */
const CASTLE_MASK = new Int8Array(64).fill(15);
CASTLE_MASK[63] = ~1 & 15; CASTLE_MASK[56] = ~2 & 15; CASTLE_MASK[60] = ~3 & 15;
CASTLE_MASK[7] = ~4 & 15; CASTLE_MASK[0] = ~8 & 15; CASTLE_MASK[4] = ~12 & 15;

/** Joue un coup supposé légal et renvoie une nouvelle position. */
export function play(p: Position, m: Move): Position {
  const board = p.board.slice();
  const piece = board[m.from], type = Math.abs(piece);
  const capture = board[m.to] !== 0;
  board[m.to] = m.promo ? m.promo * p.turn : piece;
  board[m.from] = 0;
  if (type === P && m.to === p.ep) board[m.to + 8 * p.turn] = 0;
  if (type === K && Math.abs(m.to - m.from) === 2) {
    const short = m.to > m.from;
    board[(m.from + m.to) / 2] = R * p.turn;
    board[short ? m.to + 1 : m.to - 2] = 0;
  }
  return {
    board,
    turn: -p.turn as Side,
    castling: p.castling & CASTLE_MASK[m.from] & CASTLE_MASK[m.to],
    ep: type === P && Math.abs(m.to - m.from) === 16 ? (m.from + m.to) / 2 : -1,
    half: type === P || capture ? 0 : p.half + 1,
  };
}

/** Coups possibles sans vérifier que le roi reste à l'abri. `captures` : prises et promotions seulement. */
export function pseudoMoves(p: Position, captures = false): Move[] {
  const { board: b, turn } = p;
  const out: Move[] = [];
  const pawn = (from: number, to: number) => {
    if (to < 8 || to > 55) for (const promo of [Q, N, R, B]) out.push({ from, to, promo });
    else out.push({ from, to });
  };
  for (let s = 0; s < 64; s++) {
    const type = b[s] * turn;
    if (type <= 0) continue;
    if (type === P) {
      const one = s - 8 * turn;
      if (b[one] === 0) {
        if (!captures || one < 8 || one > 55) pawn(s, one);
        const two = one - 8 * turn;
        if (!captures && s >> 3 === (turn === 1 ? 6 : 1) && b[two] === 0) out.push({ from: s, to: two });
      }
      for (const dx of [-1, 1]) {
        const t = step(s, dx, -turn);
        if (t >= 0 && (b[t] * turn < 0 || t === p.ep)) pawn(s, t);
      }
    } else if (type === N || type === K) {
      for (const t of type === N ? KNIGHT[s] : KING[s]) {
        const hit = b[t] * turn;
        if (hit < 0 || (hit === 0 && !captures)) out.push({ from: s, to: t });
      }
    } else {
      for (let d = type === B ? 4 : 0; d < (type === R ? 4 : 8); d++) {
        for (const t of RAYS[s][d]) {
          const hit = b[t] * turn;
          if (hit < 0 || (hit === 0 && !captures)) out.push({ from: s, to: t });
          if (hit !== 0) break;
        }
      }
    }
  }
  const rights = turn === 1 ? p.castling & 3 : p.castling >> 2;
  if (!captures && rights) {
    const k = turn === 1 ? 60 : 4, foe = -turn as Side;
    const free = (...list: number[]) => list.every((t) => b[t] === 0);
    if (!attacked(b, k, foe)) {
      if (rights & 1 && free(k + 1, k + 2) && !attacked(b, k + 1, foe)) out.push({ from: k, to: k + 2 });
      if (rights & 2 && free(k - 1, k - 2, k - 3) && !attacked(b, k - 1, foe)) out.push({ from: k, to: k - 2 });
    }
  }
  return out;
}

export const legalMoves = (p: Position): Move[] => pseudoMoves(p).filter((m) => !inCheck(play(p, m), p.turn));

export type Status = 'playing' | 'checkmate' | 'stalemate' | 'draw';
export function status(p: Position): Status {
  if (legalMoves(p).length === 0) return inCheck(p) ? 'checkmate' : 'stalemate';
  const rest = Array.from(p.board).filter((x) => x !== 0 && Math.abs(x) !== K).map(Math.abs);
  const bare = rest.length === 0 || (rest.length === 1 && (rest[0] === N || rest[0] === B));
  return bare || p.half >= 100 ? 'draw' : 'playing';
}

/** Notation algébrique internationale, ex. « Nbd7 », « exd6 », « O-O+ ». */
export function toSan(p: Position, m: Move): string {
  const type = Math.abs(p.board[m.from]);
  const capture = p.board[m.to] !== 0 || (type === P && m.to === p.ep);
  let san: string;
  if (type === K && Math.abs(m.to - m.from) === 2) san = m.to > m.from ? 'O-O' : 'O-O-O';
  else if (type === P) san = (capture ? `${squareName(m.from)[0]}x` : '') + squareName(m.to) + (m.promo ? `=${LETTERS[m.promo]}` : '');
  else {
    const twins = legalMoves(p).filter((o) => o.to === m.to && o.from !== m.from && p.board[o.from] === p.board[m.from]);
    const [file, rank] = squareName(m.from);
    const hint = !twins.length ? '' : twins.every((o) => squareName(o.from)[0] !== file) ? file : twins.every((o) => squareName(o.from)[1] !== rank) ? rank : file + rank;
    san = LETTERS[type] + hint + (capture ? 'x' : '') + squareName(m.to);
  }
  const next = play(p, m);
  return !inCheck(next) ? san : san + (legalMoves(next).length ? '+' : '#');
}

/** Retrouve le coup légal écrit en notation algébrique, ou null. */
export function fromSan(p: Position, san: string): Move | null {
  const text = san.replace(/[+#?!]/g, '').replace(/0/g, 'O');
  const moves = legalMoves(p);
  if (text.startsWith('O-O')) {
    const delta = text === 'O-O' ? 2 : -2;
    return moves.find((m) => Math.abs(p.board[m.from]) === K && m.to - m.from === delta) ?? null;
  }
  const parts = /^([NBRQK])?([a-h])?([1-8])?x?([a-h][1-8])(?:=?([NBRQ]))?$/.exec(text);
  if (!parts) return null;
  const [, letter, file, rank, to, promo] = parts;
  const type = letter ? LETTERS.indexOf(letter) : P;
  const found = moves.filter((m) =>
    m.to === squareIndex(to) && Math.abs(p.board[m.from]) === type
    && (!file || squareName(m.from)[0] === file) && (!rank || squareName(m.from)[1] === rank)
    && (m.promo ?? 0) === (promo ? LETTERS.indexOf(promo) : 0));
  return found.length === 1 ? found[0] : null;
}
