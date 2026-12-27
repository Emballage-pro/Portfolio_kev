import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/*
 * Bataille spatiale en arrière-plan, avec des vaisseaux de design original.
 *
 * Deux flottes : les « Lances » (fines, ivoire, tirs ambrés) et les « Marteaux » (trapus, ardoise,
 * tirs bleu Signal). Cycle périodique :
 *   arrivée en vitesse lumière (traînées) → combat tournoyant → départ en vitesse lumière → ciel calme.
 * Clin d'œil : un vieux cargo solitaire traverse parfois le ciel, très vite.
 */

const CYCLE = 70;          // durée totale d'un cycle (s)
const ARRIVE = 2.2;        // sortie d'hyperespace
const BATTLE_END = 30;     // fin du combat, début du départ
const LEAVE = 1.6;         // passage en hyperespace
/** Zone de combat : au cœur du système, entre les orbites des planètes. */
export const battle = { center: new THREE.Vector3(0, 1.2, 0), active: false };
const SHIP = 0.32;   // échelle des vaisseaux : petits face aux planètes
const CENTER = battle.center;

const Z = new THREE.Vector3(0, 0, 1);

/** Ombrage bon marché : couleurs de sommet selon l'orientation (dessus clair, dessous sombre). */
function shade(geo: THREE.BufferGeometry, base: THREE.Color) {
  const n = geo.getAttribute('normal');
  const col = new Float32Array(n.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < n.count; i++) {
    const k = 0.45 + 0.4 * n.getY(i) + 0.15 * n.getX(i);
    c.copy(base).multiplyScalar(Math.max(0.18, k));
    col.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}
const part = (g: THREE.BufferGeometry, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => {
  g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz); g.translate(x, y, z);
  return g.index ? g.toNonIndexed() : g;
};

/** « Lance » : fuseau effilé, deux ailerons en V. Avant = +Z. */
function lanceGeometry() {
  const body = part(new THREE.ConeGeometry(0.28, 2.4, 5), 0, 0, 0.2, Math.PI / 2);
  body.scale(1, 0.45, 1);
  const finL = part(new THREE.BoxGeometry(0.9, 0.04, 0.5), -0.45, 0.12, -0.6, 0, 0, 0.35);
  const finR = part(new THREE.BoxGeometry(0.9, 0.04, 0.5), 0.45, 0.12, -0.6, 0, 0, -0.35);
  const g = mergeGeometries([body, finL, finR])!;
  g.computeVertexNormals();
  return shade(g, new THREE.Color('#E9E6DF'));
}
/** « Marteau » : coque trapue, tête large, deux nacelles moteur. */
function hammerGeometry() {
  const hull = part(new THREE.BoxGeometry(0.5, 0.32, 1.5), 0, 0, 0);
  const head = part(new THREE.BoxGeometry(1.5, 0.22, 0.38), 0, 0, 0.75);
  const podL = part(new THREE.CylinderGeometry(0.13, 0.13, 0.9, 8), -0.42, -0.05, -0.45, Math.PI / 2);
  const podR = part(new THREE.CylinderGeometry(0.13, 0.13, 0.9, 8), 0.42, -0.05, -0.45, Math.PI / 2);
  const g = mergeGeometries([hull, head, podL, podR])!;
  g.computeVertexNormals();
  return shade(g, new THREE.Color('#5B6A80'));
}
/** Le vieux cargo du clin d'œil : long dos de conteneurs, cabine à l'avant, trois moteurs. */
function freighterGeometry() {
  const spine = part(new THREE.BoxGeometry(0.5, 0.5, 3.2), 0, 0, 0);
  const pods = [-1.0, -0.2, 0.6].map((z) => part(new THREE.BoxGeometry(1.0, 0.36, 0.62), 0, 0.05, z));
  const cab = part(new THREE.BoxGeometry(0.62, 0.42, 0.6), 0, 0.12, 1.85);
  const eng = [-0.3, 0, 0.3].map((x) => part(new THREE.CylinderGeometry(0.12, 0.16, 0.5, 8), x, 0, -1.8, Math.PI / 2));
  const g = mergeGeometries([spine, ...pods, cab, ...eng])!;
  g.computeVertexNormals();
  return shade(g, new THREE.Color('#B8AE9C'));
}

type Ship = { faction: 0 | 1; r: number; speed: number; phase: number; tilt: number; yaw: number; approach: THREE.Vector3; pos: THREE.Vector3; prev: THREE.Vector3; warp: number };

const ease = (x: number) => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3);

/** À n'afficher que si les animations ne sont pas réduites (voir CosmicScene). */
export function Fleet({ quality }: { quality: 'high' | 'low' }) {
  const perSide = quality === 'high' ? 9 : 5;
  const lances = useRef<THREE.InstancedMesh>(null!);
  const hammers = useRef<THREE.InstancedMesh>(null!);
  const bolts = useRef<THREE.InstancedMesh>(null!);
  const streaks = useRef<THREE.InstancedMesh>(null!);
  const engines = useRef<THREE.Points>(null!);
  const cargo = useRef<THREE.Group>(null!);
  const cargoTrail = useRef<THREE.Mesh>(null!);

  const geos = useMemo(() => ({ lance: lanceGeometry(), hammer: hammerGeometry(), freighter: freighterGeometry() }), []);
  const ships = useMemo<Ship[]>(() => {
    const list: Ship[] = [];
    for (let i = 0; i < perSide * 2; i++) {
      const faction = (i % 2) as 0 | 1;
      // chaque flotte arrive de son côté
      const approach = new THREE.Vector3(faction ? 1 : -1, (Math.random() - 0.5) * 0.4, faction ? -0.3 : 0.3).normalize();
      list.push({
        faction, r: 4.5 + Math.random() * 10.5, speed: (0.22 + Math.random() * 0.2) * (Math.random() < 0.5 ? 1 : -1),
        phase: Math.random() * Math.PI * 2, tilt: (Math.random() - 0.5) * 0.5, yaw: Math.random() * Math.PI * 2,
        approach, pos: new THREE.Vector3(), prev: new THREE.Vector3(), warp: 0,
      });
    }
    return list;
  }, [perSide]);

  const BOLTS = 48;
  const boltState = useMemo(() => Array.from({ length: BOLTS }, () => ({ life: 0, from: new THREE.Vector3(), to: new THREE.Vector3(), faction: 0 })), []);
  const engineGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ships.length * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(ships.length * 3), 3));
    return g;
  }, [ships.length]);
  const glowTex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 32;
    const g = c.getContext('2d')!; const grd = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.3, 'rgba(255,255,255,.5)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 32, 32);
    return new THREE.CanvasTexture(c);
  }, []);

  const tmp = useMemo(() => ({ m: new THREE.Object3D(), v: new THREE.Vector3(), q: new THREE.Quaternion(), c: new THREE.Color(), col: [new THREE.Color('#FFB867'), new THREE.Color('#6E9BFF')] }), []);
  const clock = useRef(CYCLE - 0.5);     // la première bataille commence peu après l'ouverture
  const cargoClock = useRef({ t: -18, dur: 7, from: new THREE.Vector3(), to: new THREE.Vector3() });

  useFrame(({ camera }, dt) => {
    const d = Math.min(dt, 0.05);
    const { m, v, q } = tmp;
        clock.current = (clock.current + d) % CYCLE;
    const t = clock.current;
    battle.active = t > ARRIVE && t < BATTLE_END;
    const visible = t < BATTLE_END + LEAVE + 0.5;

    ships.forEach((s, i) => {
      // trajectoire de combat : boucles inclinées autour du centre de la bataille
      const a = s.phase + t * s.speed;
      v.set(Math.cos(a) * s.r, Math.sin(a * 1.7) * 1.6 + (s.faction ? 1.2 : -0.6), Math.sin(a) * s.r)
        .applyAxisAngle(Z, s.tilt).applyAxisAngle(new THREE.Vector3(0, 1, 0), s.yaw).add(CENTER);
      const stagger = (i % 5) * 0.12;
      const arrive = ease((t - stagger) / ARRIVE);
      const leave = Math.max(0, (t - BATTLE_END - stagger) / LEAVE);
      // hyperespace : très loin dans la direction d'approche, puis freinage brutal ; départ à l'inverse
      const out = (1 - arrive) * 900 + Math.pow(leave, 3) * 900;
      s.prev.copy(s.pos);
      s.pos.copy(v).addScaledVector(s.approach, leave > 0 ? -out : out);
      s.warp = Math.max(1 - arrive, Math.min(1, leave * 1.5));

      const vel = v.copy(s.pos).sub(s.prev);
      if (vel.lengthSq() > 1e-8) q.setFromUnitVectors(Z, vel.normalize());
      m.position.copy(s.pos);
      m.quaternion.copy(q);
      m.scale.set(SHIP, SHIP, SHIP * (1 + s.warp * 6));
      const hidden = !visible || leave > 1.05 || t < stagger;
      if (hidden) m.scale.setScalar(0);
      m.updateMatrix();
      (s.faction ? hammers : lances).current.setMatrixAt(Math.floor(i / 2), m.matrix);

      // traînée lumineuse pendant le saut
      m.scale.set(1, 1, hidden ? 0 : s.warp * 40);
      m.position.copy(s.pos).addScaledVector(Z.clone().applyQuaternion(q), -s.warp * 20);
      m.updateMatrix();
      streaks.current.setMatrixAt(i, m.matrix);

      // lueur moteur à l'arrière
      const back = Z.clone().applyQuaternion(q).multiplyScalar((s.faction ? -0.95 : -1.3) * SHIP).add(s.pos);
      engineGeo.attributes.position.setXYZ(i, hidden ? 0 : back.x, hidden ? -9999 : back.y, back.z);
      const ec = tmp.col[s.faction];
      engineGeo.attributes.color.setXYZ(i, ec.r * 1.6, ec.g * 1.6, ec.b * 1.6);
    });
    lances.current.instanceMatrix.needsUpdate = true;
    hammers.current.instanceMatrix.needsUpdate = true;
    streaks.current.instanceMatrix.needsUpdate = true;
    engineGeo.attributes.position.needsUpdate = true;
    engineGeo.attributes.color.needsUpdate = true;

    // tirs : seulement pendant la phase de combat
    const fighting = t > ARRIVE + 0.6 && t < BATTLE_END - 0.4;
    boltState.forEach((b, i) => {
      if (b.life <= 0 && fighting && Math.random() < d * 2.2) {
        const shooter = ships[Math.floor(Math.random() * ships.length)];
        const target = ships.find((o, j) => o.faction !== shooter.faction && (j + i) % 3 === 0) ?? ships[(ships.indexOf(shooter) + 1) % ships.length];
        b.from.copy(shooter.pos); b.to.copy(target.pos).add(v.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(0.8));
        b.faction = shooter.faction; b.life = 1;
      }
      if (b.life > 0) {
        b.life -= d / 0.45;
        const k = 1 - b.life;
        m.position.lerpVectors(b.from, b.to, k);
        v.copy(b.to).sub(b.from).normalize();
        m.quaternion.setFromUnitVectors(Z, v);
        m.scale.set(1, 1, 1);
        bolts.current.setColorAt(i, tmp.col[b.faction]);
      } else {
        m.scale.setScalar(0);
      }
      m.updateMatrix();
      bolts.current.setMatrixAt(i, m.matrix);
    });
    bolts.current.instanceMatrix.needsUpdate = true;
    if (bolts.current.instanceColor) bolts.current.instanceColor.needsUpdate = true;

    // le cargo : passe toutes les 80 à 140 s, d'un bord du ciel à l'autre
    const cc = cargoClock.current;
    cc.t += d;
    if (cc.t > 0 && cc.t <= d * 1.01 + 0.0001) {
      const side = Math.random() < 0.5 ? 1 : -1;
      cc.from.set(-90 * side, 8 + Math.random() * 14, -30 - Math.random() * 40);
      cc.to.set(90 * side, 4 + Math.random() * 18, 20 + Math.random() * 30);
    }
    const k = cc.t / cc.dur;
    const on = k > 0 && k < 1;
    cargo.current.visible = on;
    cargoTrail.current.visible = on;
    if (on) {
      cargo.current.position.lerpVectors(cc.from, cc.to, k);
      v.copy(cc.to).sub(cc.from).normalize();
      cargo.current.quaternion.setFromUnitVectors(Z, v);
      cargo.current.rotation.z += Math.sin(k * 6) * 0.2; // petit roulis
      cargoTrail.current.position.copy(cargo.current.position).addScaledVector(v, -4.5);
      cargoTrail.current.quaternion.setFromUnitVectors(Z, v);
    }
    if (k >= 1) { cc.t = -(80 + Math.random() * 60); }
  });

  return (
    <group>
      <instancedMesh ref={lances} args={[geos.lance, undefined, perSide]} frustumCulled={false} raycast={() => null}>
        <meshBasicMaterial vertexColors />
      </instancedMesh>
      <instancedMesh ref={hammers} args={[geos.hammer, undefined, perSide]} frustumCulled={false} raycast={() => null}>
        <meshBasicMaterial vertexColors />
      </instancedMesh>
      <instancedMesh ref={streaks} args={[undefined, undefined, ships.length]} frustumCulled={false} raycast={() => null}>
        <boxGeometry args={[0.025, 0.025, 1]} />
        <meshBasicMaterial color={new THREE.Color('#CFE0FF').multiplyScalar(1.6)} transparent opacity={0.8} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={bolts} args={[undefined, undefined, BOLTS]} frustumCulled={false} raycast={() => null}>
        <boxGeometry args={[0.035, 0.035, 0.7]} />
        <meshBasicMaterial color={new THREE.Color(2.4, 2.4, 2.4)} blending={THREE.AdditiveBlending} transparent depthWrite={false} toneMapped={false} />
      </instancedMesh>
      <points ref={engines} geometry={engineGeo} frustumCulled={false} raycast={() => null}>
        <pointsMaterial map={glowTex} size={0.55} vertexColors transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </points>
      <group ref={cargo} visible={false} scale={1.4}>
        <mesh geometry={geos.freighter} raycast={() => null}>
          <meshBasicMaterial vertexColors />
        </mesh>
        {[-0.3, 0, 0.3].map((x) => (
          <sprite key={x} position={[x, 0, -2.15]} scale={0.7} raycast={() => null}>
            <spriteMaterial map={glowTex} color={new THREE.Color('#9FD8FF').multiplyScalar(2.2)} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
          </sprite>
        ))}
      </group>
      <mesh ref={cargoTrail} visible={false} raycast={() => null}>
        <boxGeometry args={[0.18, 0.06, 7]} />
        <meshBasicMaterial color={new THREE.Color('#9FD8FF')} transparent opacity={0.25} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
    </group>
  );
}
