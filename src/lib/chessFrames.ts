import { fromSan, LETTERS, parseFen, play, START_FEN, toSan, type Move, type Position, type Side } from './chess.ts';

/** Une pièce garde le même identifiant toute la partie : c'est ce qui permet de l'animer d'une case à l'autre. */
export interface Piece { id: number; type: number; side: Side; sq: number }
export interface Frame { pos: Position; pieces: Piece[]; move: Move | null; san: string }

const start = (): Frame => {
  const pos = parseFen(START_FEN);
  const pieces = Array.from(pos.board).flatMap((v, sq) => (v ? [{ id: sq, type: Math.abs(v), side: Math.sign(v) as Side, sq }] : []));
  return { pos, pieces, move: null, san: '' };
};

export function advance(frame: Frame, move: Move): Frame {
  const pos = play(frame.pos, move);
  const castled = LETTERS[Math.abs(frame.pos.board[move.from])] === 'K' && Math.abs(move.to - move.from) === 2;
  const rook = castled ? { from: move.to > move.from ? move.to + 1 : move.to - 2, to: (move.from + move.to) / 2 } : null;
  const pieces = frame.pieces
    .map((p) => (p.sq === move.from ? { ...p, sq: move.to, type: move.promo ?? p.type } : rook && p.sq === rook.from ? { ...p, sq: rook.to } : p))
    .filter((p) => pos.board[p.sq] === p.type * p.side); // les pièces prises ne correspondent plus à leur case
  return { pos, pieces, move, san: toSan(frame.pos, move) };
}

/** Toutes les positions d'une partie ; s'arrête avant un coup illisible plutôt que d'afficher une position fausse. */
export function replay(sans: string[]): Frame[] {
  const frames = [start()];
  for (const san of sans) {
    const frame = frames[frames.length - 1];
    const move = fromSan(frame.pos, san);
    if (!move) break;
    frames.push(advance(frame, move));
  }
  return frames;
}
