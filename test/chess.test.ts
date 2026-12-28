import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fromSan, legalMoves, parseFen, play, squareName, START_FEN, status, toSan, type Position } from '../src/lib/chess.ts';
import { analyse } from '../src/lib/chessEngine.ts';

/** Nombre de suites légales à une profondeur donnée, comparé aux valeurs de référence publiées. */
const perft = (p: Position, d: number): number => (d === 1 ? legalMoves(p).length : legalMoves(p).reduce((n, m) => n + perft(play(p, m), d - 1), 0));
const KNOWN: [string, string, number[]][] = [
  ['départ', START_FEN, [20, 400, 8902]],
  ['roques et clouages', 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -', [48, 2039, 97862]],
  ['prise en passant', '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - -', [14, 191, 2812, 43238]],
  ['promotions', 'r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq -', [6, 264, 9467]],
  ['échec à la découverte', 'rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ -', [44, 1486, 62379]],
];
for (const [name, fen, counts] of KNOWN) test(`coups légaux : ${name}`, () => counts.forEach((n, i) => assert.equal(perft(parseFen(fen), i + 1), n)));

test('notation : aller-retour pour tous les coups légaux', () => {
  for (const [, fen] of KNOWN) {
    const p = parseFen(fen);
    const all = legalMoves(p).map((m) => toSan(p, m));
    assert.equal(new Set(all).size, all.length);
    legalMoves(p).forEach((m, i) => assert.deepEqual(fromSan(p, all[i]), m));
  }
});
test('notation : coup inconnu ou illégal', () => {
  const p = parseFen(START_FEN);
  for (const san of ['e5', 'Ke2', 'xx', '', 'O-O']) assert.equal(fromSan(p, san), null);
});
test('fin de partie : mat, pat, matériel insuffisant', () => {
  let p = parseFen(START_FEN);
  for (const san of ['f3', 'e5', 'g4', 'Qh4#']) { const m = fromSan(p, san)!; assert.equal(toSan(p, m), san); p = play(p, m); }
  assert.equal(status(p), 'checkmate');
  assert.equal(status(parseFen('7k/5Q2/6K1/8/8/8/8/8 b - -')), 'stalemate');
  assert.equal(status(parseFen('7k/8/6K1/8/8/8/8/6N1 w - -')), 'draw');
});
test('adversaire : trouve le mat, prend la pièce en prise, ne joue que des coups légaux', () => {
  const mate = parseFen('6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - -');
  const a = analyse(mate, 400); assert.equal(toSan(mate, a.move!), 'Rd8#'); assert.equal(a.mate, true); assert.ok(a.score > 0);
  const hang = parseFen('4k3/8/8/3q4/4P3/8/8/4K3 w - -');
  assert.equal(squareName(analyse(hang, 200).move!.to), 'd5');
  let p = parseFen(START_FEN);
  for (let i = 0; i < 40 && status(p) === 'playing'; i++) { const { move } = analyse(p, 15); assert.ok(legalMoves(p).some((m) => m.from === move!.from && m.to === move!.to && m.promo === move!.promo)); p = play(p, move!); }
});
