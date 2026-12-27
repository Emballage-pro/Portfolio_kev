import type { Platform } from '../data/platforms';

/*
 * Horloge orbitale partagée, avec écartement automatique.
 *
 * Chaque planète garde sa propre vitesse, mais quand deux planètes se rapprochent à moins de
 * MIN_GAP (en angle autour du trou noir), une force douce ralentit celle qui rattrape et pousse
 * celle de devant. Résultat : elles ne se croisent jamais de près, ni dans l'espace ni à l'écran,
 * et finissent par se répartir régulièrement autour du centre.
 */
const MIN_GAP = (112 * Math.PI) / 180;
const PUSH = 0.2; // rad/s de correction maximale
const angles = new Map<string, number>();

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export function orbitAngle(p: Platform) {
  if (!angles.has(p.id)) angles.set(p.id, p.orbitalPhase);
  return angles.get(p.id)!;
}

export function stepOrbits(platforms: Platform[], dt: number) {
  const v = platforms.map((p) => p.orbitalSpeed);
  for (let i = 0; i < platforms.length; i++) {
    for (let j = i + 1; j < platforms.length; j++) {
      const d = wrap(orbitAngle(platforms[j]) - orbitAngle(platforms[i]));
      const gap = Math.abs(d);
      if (gap >= MIN_GAP) continue;
      const k = Math.min(1, (MIN_GAP - gap) / (MIN_GAP * 0.3)); // réponse ferme : l'écart reste proche de MIN_GAP
      const push = PUSH * k * k * (3 - 2 * k) + 0.02 * k; // montée douce
      const s = Math.sign(d) || 1;
      v[i] -= push * s;
      v[j] += push * s;
    }
  }
  platforms.forEach((p, i) => {
    // jamais à reculons : au pire, une planète ralentit fortement
    const speed = Math.max(v[i], p.orbitalSpeed * 0.2);
    angles.set(p.id, orbitAngle(p) + speed * dt);
  });
}
