import * as THREE from 'three';
import type { Platform } from '../data/platforms';

const tilt = new THREE.Euler();
const tmp = new THREE.Vector3();

/** Position d'une planète sur son orbite elliptique (l'astre central est un foyer). */
export function orbitPosition(p: Platform, angle: number, out: THREE.Vector3) {
  const a = p.orbitalRadius;
  const e = p.orbitalEccentricity;
  const b = a * Math.sqrt(1 - e * e);
  tmp.set(a * Math.cos(angle) - a * e, 0, b * Math.sin(angle));
  tilt.set(p.orbitalInclination, 0, 0);
  return out.copy(tmp.applyEuler(tilt));
}

/** Points d'une orbite complète, pour la tracer. */
export function orbitPoints(p: Platform, segments = 256) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    pts.push(orbitPosition(p, (i / segments) * Math.PI * 2, new THREE.Vector3()));
  }
  return pts;
}
