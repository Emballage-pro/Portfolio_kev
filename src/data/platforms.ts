/**
 * Source unique des données CTF.
 * Modifie ce fichier pour mettre à jour la page : la scène 3D ne lit que ces valeurs.
 * `null` = donnée non renseignée (affichée comme « — »). Ne jamais mettre de valeur inventée.
 * Chiffres repris de l'ancien portfolio (sbt-kevin.dev), décembre 2026.
 * Ceux de Root-Me sont remplacés par les chiffres en direct quand api/root-me répond.
 */

import type { Dict } from '../i18n';

export type PlanetSurface = 'ice' | 'circuit' | 'ocean';

/** `null` = « — » ; `{ top: 20 }` = « Top 20 % », écrit dans la langue active. */
export type StatValue = number | string | null | { top: number };

/** Une ligne de la fiche : la clé donne le libellé (src/i18n, ctf.stats). */
export interface PlatformStat {
  key: keyof Dict['ctf']['stats'];
  value: StatValue;
}

export interface Platform {
  /** Les textes de la fiche (présentation, puces) sont dans src/i18n, ctf.platforms[id]. */
  id: keyof Dict['ctf']['platforms'];
  platformName: string;
  code: string;
  /** Adresse du profil public, ou null tant qu'elle n'est pas connue (le bouton est alors masqué). */
  profileUrl: string | null;
  /** Quatre statistiques affichées en grille dans la fiche. */
  stats: PlatformStat[];
  /** Progression 0 → 1, ou null pour masquer la barre. */
  progress: number | null;
  /** Date des chiffres lus en direct par l'API (ISO), absente pour les chiffres enregistrés. */
  liveAt?: string;
  /** Apparence de la planète */
  planetColor: string; // couleur dominante, sert aussi d'accent dans l'interface
  planetPalette: [string, string, string]; // sombre, moyen, clair
  surface: PlanetSurface;
  planetRadius: number;
  hasRings: boolean;
  /** Mouvement */
  orbitalRadius: number;
  orbitalEccentricity: number; // 0 = cercle
  orbitalInclination: number; // radians
  orbitalSpeed: number; // radians / seconde
  orbitalPhase: number; // position de départ, radians
  rotationSpeed: number; // radians / seconde
  axialTilt: number; // radians
}

export const platforms: Platform[] = [
  {
    id: 'root-me',
    platformName: 'Root-Me',
    code: 'P-01',
    profileUrl: 'https://www.root-me.org/KEV-858136?inc=score&lang=fr',
    stats: [
      { key: 'challengesDone', value: 12 },
      { key: 'points', value: '90+' },
      { key: 'categories', value: 6 },
      { key: 'ranking', value: null },
    ],
    progress: null,
    planetColor: '#7FC4D8',
    planetPalette: ['#0B3A4A', '#9FC3D0', '#F1F7F9'], // glace et fissures cyan
    surface: 'ice',
    planetRadius: 0.7,
    hasRings: false,
    orbitalRadius: 6.2,
    orbitalEccentricity: 0.06,
    orbitalInclination: 0.05,
    orbitalSpeed: 0.16,
    orbitalPhase: 1.9,
    rotationSpeed: 0.22,
    axialTilt: 0.35,
  },
  {
    id: 'hack-the-box',
    platformName: 'Hack The Box',
    code: 'P-02',
    profileUrl: null, // [URL du profil Hack The Box]
    stats: [
      { key: 'machines', value: 1 },
      { key: 'challenges', value: 5 },
      { key: 'rank', value: 'Beginner' },
      { key: 'points', value: null },
    ],
    progress: null,
    planetColor: '#A4F07A', // vert HTB adouci (le #9FEF00 officiel est très acide à l'écran)
    planetPalette: ['#0A0E14', '#3A4352', '#8C97A6'], // ville gris acier, autoroutes vertes
    surface: 'circuit',
    planetRadius: 1.05,
    hasRings: true,
    orbitalRadius: 9.6,
    orbitalEccentricity: 0.08,
    orbitalInclination: -0.07,
    orbitalSpeed: 0.095,
    orbitalPhase: 6.09,
    rotationSpeed: 0.35,
    axialTilt: 0.42,
  },
  {
    id: 'tryhackme',
    platformName: 'TryHackMe',
    code: 'P-03',
    profileUrl: null, // [URL du profil TryHackMe]
    stats: [
      { key: 'rooms', value: '20+' },
      { key: 'points', value: 2086 },
      { key: 'globalRank', value: { top: 20 } },
      { key: 'paths', value: 6 },
    ],
    progress: null,
    planetColor: '#E0443C',
    planetPalette: ['#0B1322', '#22355A', '#E8EDF4'], // océan bleu nuit, nuages, cyclone rouge
    surface: 'ocean',
    planetRadius: 0.9,
    hasRings: false,
    orbitalRadius: 13.4,
    orbitalEccentricity: 0.1,
    orbitalInclination: 0.1,
    orbitalSpeed: 0.06,
    orbitalPhase: 3.99,
    rotationSpeed: 0.18,
    axialTilt: 0.2,
  },
];

/** Réponse de notre fonction serveur api/root-me.js. */
interface RootMeLive { score: number | null; position: number | null; challenges: number; categories: number; updatedAt: string }

const isLive = (d: unknown): d is RootMeLive =>
  typeof d === 'object' && d !== null && typeof (d as RootMeLive).challenges === 'number' && typeof (d as RootMeLive).updatedAt === 'string';

/**
 * Chiffres Root-Me lus en direct par api/root-me.js (la clé d'API reste sur le serveur).
 * Sans serveur, sans clé ou en cas de panne, la page garde les chiffres enregistrés ci-dessus.
 */
export async function loadPlatforms(signal?: AbortSignal): Promise<Platform[]> {
  try {
    const res = await fetch('api/root-me', { signal, headers: { accept: 'application/json' } });
    if (!res.ok || !res.headers.get('content-type')?.includes('json')) return platforms;
    const d: unknown = await res.json();
    if (!isLive(d)) return platforms;
    return platforms.map((p) => p.id !== 'root-me' ? p : {
      ...p,
      liveAt: d.updatedAt,
      stats: [
        { key: 'challengesDone', value: d.challenges },
        { key: 'points', value: d.score },
        { key: 'categories', value: d.categories },
        { key: 'ranking', value: d.position },
      ],
    });
  } catch {
    return platforms;
  }
}
