import { afterEach, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';

const realFetch = globalThis.fetch;
let api, calls;
const PROFILE = { id_auteur: '1', score: '115', position: '', validations: [
  { id_challenge: '5', id_rubrique: '68' }, { id_challenge: '6', id_rubrique: '68' }, { id_challenge: '9', id_rubrique: '182' }, { id_challenge: '9', id_rubrique: '182' },
] };
const stub = (...responses) => { globalThis.fetch = async (url, init) => { calls.push({ url, init }); const r = responses[Math.min(calls.length, responses.length) - 1]; if (r instanceof Error) throw r; return r(); }; };
const ok = (body) => () => new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' } });

beforeEach(async () => { calls = []; process.env.ROOTME_API_KEY = 'cle-de-test'; delete process.env.ROOTME_USER_ID; api = await import(`../api/root-me.js?${Math.random()}`); });
afterEach(() => { globalThis.fetch = realFetch; });

test('renvoie seulement les chiffres utiles, en cache CDN', async () => {
  stub(ok(PROFILE));
  const res = await api.GET();
  const { updatedAt, ...rest } = await res.json();
  assert.deepEqual(rest, { score: 115, position: null, challenges: 3, categories: 2 });
  assert.ok(!Number.isNaN(Date.parse(updatedAt)));
  assert.match(res.headers.get('cache-control'), /s-maxage=3600/);
  assert.equal(calls[0].url, 'https://api.www.root-me.org/auteurs/858136');
  assert.equal(calls[0].init.headers.cookie, 'api_key=cle-de-test');
});
test('sans clé : 503 et aucun appel', async () => {
  delete process.env.ROOTME_API_KEY; stub(ok(PROFILE));
  assert.equal((await api.GET()).status, 503); assert.equal(calls.length, 0);
});
test('clé refusée : 503, la clé ne fuit pas', async () => {
  stub(() => new Response('non', { status: 401 }));
  const res = await api.GET(); const text = await res.text();
  assert.equal(res.status, 503); assert.ok(!text.includes('cle-de-test')); assert.equal(res.headers.get('cache-control'), 'no-store');
});
test('429 : garde la dernière bonne réponse et respecte la pause', async () => {
  stub(ok(PROFILE), () => new Response('', { status: 429, headers: { 'retry-after': '120' } }));
  await api.GET();
  assert.equal((await (await api.GET()).json()).challenges, 3);
  await api.GET();
  assert.equal(calls.length, 2);
});
test('réponse inattendue ou panne réseau : 503', async () => {
  stub(ok({ erreur: 'x' })); assert.equal((await api.GET()).status, 503);
  stub(new TypeError('réseau')); assert.equal((await api.GET()).status, 503);
});
