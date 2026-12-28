# Portfolio — Kevin SABERT

Site : https://www.sbt-kevin.dev

Vite, React 19, Motion et une scène 3D (React Three Fiber) pour la page CTF. Trois langues : français, anglais, hongrois.

## Lancer le projet

```bash
npm install
npm run dev      # développement
npm run build    # production, dans dist/
npm test         # tests de la fonction Root-Me
```

## Où modifier quoi

- Textes : `src/i18n/fr.ts` (référence), `en.ts`, `hu.ts`. TypeScript signale toute clé oubliée.
- Accueil, compétences, liens : `src/pages/HomePage.tsx`.
- Projets : `src/pages/ProjectsPage.tsx`, images dans `src/assets/projects/`.
- Page CTF : `src/data/platforms.ts` (chiffres enregistrés, liens des profils), scène 3D dans `src/scene/`.
- Échecs : `src/pages/PassionPage.tsx`.

## Compétences

`src/components/SkillSky.tsx` dessine la constellation (projets, savoir-faire et liens entre eux). Les études de cas sont dans `src/i18n`, `home.skills.cases` ; la ligne « Ce que j'ai appris » (`learned`) disparaît si le texte est vide.

## Échiquier de la page Passion

- `api/chess.js` lit l'API publique de Chess.com (aucune clé) pour le compte `embalage_longman` : classement rapide et cinq victoires récentes en rapide, contre un joueur de niveau proche, blancs et noirs alternés. Réponse gardée 6 h. Pour changer de compte : variable `CHESS_USER` et `CHESS_USER` dans `src/data/games.ts`.
- Sans serveur ou si Chess.com ne répond pas, la page garde le relevé de `src/data/games.json`.
- `src/components/ChessBoard.tsx` rejoue les parties et laisse le visiteur prendre la main ; `src/lib/chess.ts` contient les règles, `src/lib/chessEngine.ts` l'adversaire (calcul dans un worker).

## Chiffres Root-Me en direct

`api/root-me.js` est une fonction serveur Vercel : elle interroge l'API Root-Me et renvoie seulement le score, le classement et le nombre de challenges et de catégories. La réponse est gardée une heure.

Variable d'environnement à définir dans Vercel (Settings > Environment Variables), puis redéployer : `ROOTME_API_KEY`. En local, copier `.env.example` en `.env.local`. La clé ne doit jamais être ajoutée au dépôt. Sans clé, la page affiche les chiffres enregistrés.

## Mise en ligne

Vercel déploie `main` automatiquement sur www.sbt-kevin.dev. Les autres branches ont leur propre aperçu.

## Crédits

Photos des projets Scanneur et Homelab : [Unsplash](https://unsplash.com/license). Logos des plateformes : [Simple Icons](https://simpleicons.org) (CC0).
