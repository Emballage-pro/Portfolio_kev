import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { SHAFT_DIR } from './StationBeam';

/*
 * Immeubles de la planète-ville : des tours en volume, posées sur la surface et orientées
 * selon la verticale locale. Plus hautes et plus serrées en grappes (centres d'affaires),
 * absentes du puits-canon et de son esplanade. Éclairées par le trou noir (lumière ponctuelle au centre),
 * avec des fenêtres légèrement lumineuses.
 */
export function CityTowers({ radius, quality }: { radius: number; quality: 'high' | 'low' }) {
  const count = quality === 'high' ? 320 : 160;
  const mesh = useRef<THREE.InstancedMesh>(null!);
  const geo = useMemo(() => {
    const g = new THREE.BoxGeometry(1, 1, 1);
    g.translate(0, 0.5, 0);               // base au sol
    return g;
  }, []);

  useLayoutEffect(() => {
    const m = new THREE.Object3D();
    const up = new THREE.Vector3(0, 1, 0);
    const n = new THREE.Vector3();
    const c = new THREE.Color();
    // centres d'affaires : quelques pôles où les tours sont plus hautes
    const hubs = Array.from({ length: 7 }, () => new THREE.Vector3().randomDirection());
    let placed = 0, guard = 0;
    while (placed < count && guard++ < count * 20) {
      n.randomDirection();
      const angShaft = n.angleTo(SHAFT_DIR);
      if (angShaft < 0.26) continue;                      // puits + esplanade dégagés
      const hub = Math.max(...hubs.map((h) => Math.max(0, 1 - n.angleTo(h) / 0.45)));
      if (Math.random() > 0.25 + hub * 0.75) continue;    // densité plus forte près des pôles
      const h = radius * (0.04 + Math.pow(Math.random(), 2) * 0.1 + hub * hub * 0.12);
      const w = radius * (0.025 + Math.random() * 0.03);
      m.position.copy(n).multiplyScalar(radius * 0.995);
      m.quaternion.setFromUnitVectors(up, n);
      m.rotateY(Math.random() * Math.PI);
      m.scale.set(w, h, w * (0.6 + Math.random() * 0.8));
      m.updateMatrix();
      mesh.current.setMatrixAt(placed, m.matrix);
      c.set('#9AA3B2').multiplyScalar(0.7 + Math.random() * 0.5);
      mesh.current.setColorAt(placed, c);
      placed++;
    }
    mesh.current.count = placed;
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  }, [count, radius]);

  return (
    <instancedMesh ref={mesh} args={[geo, undefined, count]} raycast={() => null}>
      <meshStandardMaterial color="#ffffff" roughness={0.55} metalness={0.35} emissive="#FFD9A0" emissiveIntensity={0.05} />
    </instancedMesh>
  );
}
