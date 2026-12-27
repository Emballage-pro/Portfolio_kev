import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { Platform } from '../data/platforms';
import { live, useSelection } from '../state/selection';

const UP = new THREE.Vector3(0, 1, 0);
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Caméra : vue d'ensemble libre (rotation douce, zoom), puis transition fluide vers la planète
 * sélectionnée, qu'elle suit sur son orbite. Retour à la vue d'ensemble à la fermeture.
 */
export function CameraRig({ platforms, home, reduced }: { platforms: Platform[]; home: [number, number, number]; reduced: boolean }) {
  const controls = useRef<OrbitControlsImpl>(null!);
  const { camera, size } = useThree();
  const { selectedId } = useSelection();
  const tr = useRef({ t: 1, fromPos: new THREE.Vector3(), fromTarget: new THREE.Vector3(), lastTarget: new THREE.Vector3() });
  const tmp = useRef({ pos: new THREE.Vector3(), target: new THREE.Vector3(), off: new THREE.Vector3() });
  const projected = new THREE.Vector3();
  const shift = useRef(0);
  const shiftY = useRef(0);

  // démarre une transition à chaque changement de sélection
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    tr.current.t = 0;
    tr.current.fromPos.copy(camera.position);
    tr.current.fromTarget.copy(c.target);
  }, [selectedId, camera]);

  useFrame((_, dt) => {
    const c = controls.current;
    if (!c) return;
    const d = Math.min(dt, 0.05);
    const s = tr.current;
    const sel = platforms.find((p) => p.id === selectedId);
    const { pos, target, off } = tmp.current;

    if (sel) {
      const w = live.planetWorld.get(sel.id);
      if (w) {
        target.copy(w);
        // place la caméra à l'extérieur de l'orbite, légèrement au-dessus, la planète décalée pour laisser place au panneau
        off.copy(w).setY(0).normalize().applyAxisAngle(UP, size.width < 760 ? 0 : 0.42);
        const dist = sel.planetRadius * (size.width < 760 ? 10 : 9) + 4.5;
        pos.copy(w).addScaledVector(off, dist).addScaledVector(UP, dist * 0.38);
      }
    } else {
      target.set(0, 0, 0);
      pos.set(...home);
    }

    if (s.t < 1) {
      s.t = Math.min(1, s.t + d / (reduced ? 0.6 : 1.6));
      const k = ease(s.t);
      // on vise la position cible courante (la planète bouge pendant la transition)
      camera.position.lerpVectors(s.fromPos, pos, k);
      c.target.lerpVectors(s.fromTarget, target, k);
      s.lastTarget.copy(c.target);
    } else if (sel) {
      // suivi : on translate la caméra avec la planète, l'utilisateur peut tourner autour d'elle
      const delta = target.clone().sub(s.lastTarget);
      camera.position.add(delta);
      c.target.copy(target);
      s.lastTarget.copy(target);
    }
    c.autoRotate = !sel && !reduced && s.t >= 1;
    // décale le cadrage pour laisser respirer le texte à gauche (desktop, vue d'ensemble)
    const wantShift = size.width < 760 ? 0 : sel ? size.width * 0.1 : -size.width * 0.14;
    // sur mobile, la feuille d'infos occupe le bas : on remonte la planète dans le tiers supérieur
    const wantShiftY = size.width < 760 ? (sel ? size.height * 0.27 : size.height * 0.1) : 0;
    shift.current = THREE.MathUtils.damp(shift.current, wantShift, 3, d);
    shiftY.current = THREE.MathUtils.damp(shiftY.current, wantShiftY, 3, d);
    (camera as THREE.PerspectiveCamera).setViewOffset(size.width, size.height, shift.current, shiftY.current, size.width, size.height);
    c.update();

    // position à l'écran de la planète sélectionnée, pour le panneau HTML
    if (sel) {
      const w = live.planetWorld.get(sel.id)!;
      projected.copy(w).project(camera);
      const edge = w.clone().add(new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar(sel.planetRadius * 1.15)).project(camera);
      live.screen.x = (projected.x * 0.5 + 0.5) * size.width;
      live.screen.y = (-projected.y * 0.5 + 0.5) * size.height;
      live.screen.r = Math.abs(edge.x - projected.x) * 0.5 * size.width;
      live.screen.visible = projected.z < 1;
    } else {
      live.screen.visible = false;
    }
  });

  return (
    <OrbitControls ref={controls} makeDefault enablePan={false} enableDamping dampingFactor={0.06}
      minDistance={2.5} maxDistance={48} maxPolarAngle={Math.PI * 0.49} minPolarAngle={Math.PI * 0.12}
      autoRotateSpeed={0.18} rotateSpeed={0.5} zoomSpeed={0.7} />
  );
}
