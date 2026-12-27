/**
 * Fonction serveur (Vercel) : GET /api/root-me
 *
 * Lit le profil Root-Me et ne renvoie que les chiffres affichés sur la page CTF.
 * La clé d'API reste ici : elle vient de la variable d'environnement ROOTME_API_KEY et n'atteint jamais le navigateur.
 *
 * - ROOTME_API_KEY : clé copiée depuis les préférences du compte Root-Me (obligatoire).
 * - ROOTME_USER_ID : identifiant du profil (858136 par défaut).
 *
 * Écrite en JavaScript simple pour ne dépendre d'aucune version de TypeScript chez l'hébergeur.
 */
const API = 'https://api.www.root-me.org/auteurs/';
const DEFAULT_USER_ID = '858136';

// Root-Me limite le nombre d'appels : la réponse est gardée 1 h par le CDN, puis servie périmée pendant son renouvellement.
const CACHE = 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400';

/** Dernière bonne réponse et fin de pause imposée par Root-Me (429), tant que l'instance reste en mémoire. */
let last = null;
let pausedUntil = 0;

const json = (body, status, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });

/** Nombre positif, ou null si Root-Me ne donne rien (chaîne vide, champ absent). */
const number = (v) => {
  const n = Number.parseInt(String(v ?? ''), 10);
  return Number.isFinite(n) && n >= 0 ? n : null;
};

/** Garde seulement les chiffres utiles d'un profil Root-Me ; null si la réponse n'est pas un profil. */
export function summarize(raw, now = new Date()) {
  const author = Array.isArray(raw) ? raw[0] : raw;
  if (!author || typeof author !== 'object' || !Array.isArray(author.validations)) return null;
  const { validations } = author;
  const position = number(author.position);
  return {
    score: number(author.score),
    position: position === 0 ? null : position,
    challenges: new Set(validations.map((v) => String(v.id_challenge))).size,
    categories: new Set(validations.map((v) => v.id_rubrique).filter(Boolean).map(String)).size,
    updatedAt: now.toISOString(),
  };
}

const unavailable = (reason) => (last ? json(last, 200) : json({ error: reason }, 503));

export async function GET() {
  const key = process.env.ROOTME_API_KEY?.trim();
  if (!key) return json({ error: 'ROOTME_API_KEY manquante' }, 503);
  if (Date.now() < pausedUntil) return unavailable('Root-Me demande de patienter');

  try {
    const id = process.env.ROOTME_USER_ID?.trim() || DEFAULT_USER_ID;
    const res = await fetch(API + encodeURIComponent(id), {
      headers: { cookie: `api_key=${encodeURIComponent(key)}`, accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
    });
    if (res.status === 429) {
      pausedUntil = Date.now() + (number(res.headers.get('retry-after')) ?? 60) * 1000;
      return unavailable('Root-Me demande de patienter');
    }
    if (!res.ok) {
      console.error(`Root-Me a répondu ${res.status}`);
      return unavailable(res.status === 401 || res.status === 403 ? 'clé Root-Me refusée' : 'Root-Me indisponible');
    }
    const data = summarize(await res.json());
    if (!data) return unavailable('réponse Root-Me inattendue');
    last = data;
    return json(data, 200, { 'cache-control': CACHE });
  } catch (err) {
    console.error('Appel Root-Me impossible :', err instanceof Error ? err.name : 'erreur');
    return unavailable('Root-Me injoignable');
  }
}
