/**
 * Fonction serveur (Vercel) : GET /api/chess
 *
 * Lit l'API publique de Chess.com (sans clé) et renvoie le classement et cinq parties récentes du compte.
 * Choix : victoires en rapide contre un joueur de niveau proche, blancs et noirs alternés, ouvertures variées.
 * Le pseudo de l'adversaire n'est pas renvoyé : seulement son classement.
 *
 * - CHESS_USER : pseudo Chess.com (embalage_longman par défaut).
 */
const API = 'https://api.chess.com/pub/player/';
const DEFAULT_USER = 'embalage_longman';
const WANTED = 5;
/** Demi-coups : trop courte, une partie n'a rien à montrer ; trop longue, personne ne la regarde jusqu'au bout. */
const MIN_PLIES = 24, MAX_PLIES = 120;
const MAX_GAP = 200;
const MONTHS = 6;

// Une nouvelle partie n'a pas besoin d'apparaître à la minute : 6 h de cache, puis version périmée pendant le renouvellement.
const CACHE = 'public, max-age=0, s-maxage=21600, stale-while-revalidate=86400';

let last = null;

const json = (body, status, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });

const DRAWS = new Set(['agreed', 'repetition', 'stalemate', 'insufficient', '50move', 'timevsinsufficient']);

/** Coups d'un PGN, en notation algébrique, sans les pendules ni les numéros. */
export function movesOf(pgn) {
  const body = String(pgn ?? '').replace(/^\[.*\]\s*$/gm, '').replace(/\{[^}]*\}/g, ' ').replace(/\$\d+/g, ' ');
  return body.split(/\s+/).filter((t) => t && !/^\d+\.+$/.test(t) && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(t)).map((t) => t.replace(/^\d+\.+/, ''));
}

/** « https://www.chess.com/openings/Italian-Game-Giuoco-Piano-4.c3 » → « Italian Game Giuoco Piano ». */
export function openingOf(game) {
  const url = game.eco ?? /\[ECOUrl "([^"]+)"\]/.exec(game.pgn ?? '')?.[1] ?? '';
  const slug = decodeURIComponent(String(url).split('/openings/')[1] ?? '');
  return slug.split(/-?\d+\./)[0].replace(/\.+$/, '').replace(/-/g, ' ').trim() || null;
}

/** Garde ce que l'échiquier affiche ; null si la partie ne convient pas (variante, trop courte, abandonnée au départ). */
export function summarize(game, user) {
  const white = game?.white?.username?.toLowerCase() === user.toLowerCase();
  const black = game?.black?.username?.toLowerCase() === user.toLowerCase();
  if (game?.rules !== 'chess' || white === black || /\[SetUp "1"\]/.test(game.pgn ?? '')) return null;
  const me = white ? game.white : game.black, foe = white ? game.black : game.white;
  const moves = movesOf(game.pgn);
  if (moves.length < MIN_PLIES || me.result === 'abandoned' || foe.result === 'abandoned') return null;
  return {
    url: game.url,
    side: white ? 'white' : 'black',
    result: me.result === 'win' ? 'win' : DRAWS.has(me.result) ? 'draw' : 'loss',
    me: me.rating ?? null,
    foe: foe.rating ?? null,
    speed: game.time_class,
    date: new Date(game.end_time * 1000).toISOString().slice(0, 10),
    opening: openingOf(game),
    moves,
  };
}

export const isGood = (g) =>
  g.result === 'win' && g.speed === 'rapid' && g.moves.length <= MAX_PLIES && g.me !== null && g.foe !== null && Math.abs(g.me - g.foe) <= MAX_GAP;

const family = (g) => (g.opening ?? '').split(' ').slice(0, 2).join(' ');

/** Prend dans une liste triée de la plus récente à la plus ancienne : un camp puis l'autre, si possible sans répéter une ouverture. */
export function pick(games, wanted = WANTED) {
  const good = games.filter(isGood);
  const pool = good.length >= wanted ? good : [...good, ...games.filter((g) => !isGood(g))];
  const out = [], seen = new Set();
  while (out.length < Math.min(wanted, pool.length)) {
    const side = out.length % 2 ? 'black' : 'white';
    const left = pool.filter((g) => !out.includes(g));
    const next = left.find((g) => g.side === side && !seen.has(family(g))) ?? left.find((g) => g.side === side) ?? left[0];
    seen.add(family(next));
    out.push(next);
  }
  return out;
}

const read = async (url) => {
  const res = await fetch(url, { headers: { accept: 'application/json', 'user-agent': 'portfolio-chess-board' }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`Chess.com a répondu ${res.status}`);
  return res.json();
};

export async function GET() {
  const user = process.env.CHESS_USER?.trim() || DEFAULT_USER;
  const base = API + encodeURIComponent(user.toLowerCase());
  try {
    const [stats, { archives = [] }] = await Promise.all([read(`${base}/stats`), read(`${base}/games/archives`)]);
    const games = [];
    for (const url of archives.slice(-MONTHS).reverse()) {
      const month = await read(url);
      games.push(...month.games.map((g) => ({ g, s: summarize(g, user) })).filter((x) => x.s).sort((a, b) => b.g.end_time - a.g.end_time).map((x) => x.s));
      const good = games.filter(isGood), whites = good.filter((g) => g.side === 'white').length;
      if (whites >= WANTED && good.length - whites >= WANTED) break;
    }
    const ratings = Object.fromEntries(['rapid', 'blitz', 'bullet'].map((k) => [k, stats[`chess_${k}`]?.last?.rating ?? null]));
    last = { user, ratings, games: pick(games), updatedAt: new Date().toISOString() };
    return json(last, 200, { 'cache-control': CACHE });
  } catch (err) {
    console.error('Appel Chess.com impossible :', err instanceof Error ? err.message : 'erreur');
    return last ? json(last, 200) : json({ error: 'Chess.com indisponible' }, 503);
  }
}
