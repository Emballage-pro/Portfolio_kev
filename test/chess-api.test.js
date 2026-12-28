import { afterEach, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { movesOf, openingOf, pick, summarize } from '../api/chess.js';

const realFetch = globalThis.fetch;
const SANS = 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O b5 Bb3 d5 exd5 Nxd5 Nxe5 Nxe5 Rxe5 c6 d4 Bd6 Re1 Qh4 g3 Qh3'.split(' ');
const PGN = `[Event "Live Chess"]\n[Result "1-0"]\n[ECOUrl "https://www.chess.com/openings/Ruy-Lopez-Opening-Morphy-Defense-4.Ba4"]\n\n`
  + SANS.map((s, i) => `${Math.floor(i / 2) + 1}${i % 2 ? '...' : '.'} ${s} {[%clk 0:09:${59 - i}.9]}`).join(' ') + ' 1-0\n';
const game = (n, white, over = {}) => {
  const me = { username: 'Joueur', rating: 1000 + n, result: 'win' }, foe = { username: 'Adversaire', rating: 990, result: 'resigned' };
  return { url: `https://www.chess.com/game/live/${n}`, rules: 'chess', time_class: 'rapid', end_time: 1766000000 + n, pgn: PGN, white: white ? me : foe, black: white ? foe : me, ...over };
};
beforeEach(() => { process.env.CHESS_USER = 'joueur'; });
afterEach(() => { globalThis.fetch = realFetch; });

test('PGN : coups sans pendules, nom de l’ouverture', () => {
  assert.deepEqual(movesOf(PGN), SANS);
  assert.equal(openingOf({ pgn: PGN }), 'Ruy Lopez Opening Morphy Defense');
  assert.equal(openingOf({ eco: 'https://www.chess.com/openings/Sicilian-Defense' }), 'Sicilian Defense');
  assert.equal(openingOf({}), null);
});
test('partie : camp, résultat, et aucun pseudo d’adversaire', () => {
  const s = summarize(game(1, false), 'JOUEUR');
  assert.equal(s.side, 'black'); assert.equal(s.result, 'win'); assert.equal(s.me, 1001); assert.equal(s.foe, 990);
  assert.ok(!JSON.stringify(s).includes('Adversaire'));
  assert.equal(summarize(game(1, true, { rules: 'chess960' }), 'joueur'), null);
  assert.equal(summarize(game(1, true, { pgn: '1. e4 e5 1-0' }), 'joueur'), null);
  assert.equal(summarize(game(1, true), 'quelqu’un'), null);
});
test('choix : blancs et noirs alternés, cinq au plus', () => {
  const list = [1, 2, 3, 4, 5, 6, 7].map((n) => summarize(game(n, n !== 2 && n !== 5), 'joueur'));
  assert.deepEqual(pick(list).map((g) => g.side), ['white', 'black', 'white', 'black', 'white']);
  assert.equal(pick(list.slice(0, 2)).length, 2);
  // les victoires en rapide passent avant ; le reste ne sert qu'à compléter
  const lost = { ...list[0], url: 'perdue', result: 'loss' }, blitz = { ...list[2], url: 'blitz', speed: 'blitz' };
  assert.ok(pick([lost, blitz, ...list]).every((g) => g.url !== 'perdue' && g.url !== 'blitz'));
  assert.ok(pick([lost, list[1]]).some((g) => g.url === 'perdue'));
  // une autre ouverture est préférée quand il y en a une
  const other = { ...list[3], url: 'autre', opening: 'Danish Gambit' };
  assert.equal(pick([list[0], list[1], list[2], other, list[4]])[2].url, 'autre');
});
test('réponse complète, en cache CDN ; panne : dernière bonne réponse', async () => {
  const { GET } = await import(`../api/chess.js?${Math.random()}`);
  globalThis.fetch = async () => new Response('', { status: 503 });
  assert.equal((await GET()).status, 503);
  globalThis.fetch = async (url) => Response.json(url.endsWith('/stats') ? { chess_rapid: { last: { rating: 1010 } } } : url.endsWith('/archives') ? { archives: ['https://api.chess.com/pub/player/joueur/games/2026/12'] } : { games: [game(1, true), game(2, false), game(3, true)] });
  const res = await GET(), d = await res.json();
  assert.match(res.headers.get('cache-control'), /s-maxage=21600/);
  assert.deepEqual(d.ratings, { rapid: 1010, blitz: null, bullet: null });
  assert.deepEqual(d.games.map((g) => g.url.at(-1)), ['3', '2', '1']);
  globalThis.fetch = async () => { throw new TypeError('réseau'); };
  assert.equal((await (await GET()).json()).games.length, 3);
});
