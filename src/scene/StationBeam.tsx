import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/*
 * Canon de la planète-ville Hack The Box (design original).
 *
 * Un puits est creusé dans la ville (géométrie et shader de la planète). Périodiquement, le fond du puits
 * se charge, puis un rayon vert jaillit dans l'axe du puits. Le tir n'a lieu que lorsque le puits regarde
 * vers l'extérieur du système, pour que le rayon ne traverse jamais le trou noir ni les autres planètes.
 */
export const SHAFT_DIR = new THREE.Vector3(0, 0.35, 0.94).normalize();   // axe du puits (repère de la planète)
const PERIOD = 20;      // délai minimal entre deux tirs (s)
const CHARGE = 2.2;
const FIRE = 2.0;
const LENGTH = 90;

/** État partagé avec le shader de la planète (lueur du puits). */
export const stationFx = { glow: 0 };

const beamVertex = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`;
const beamFragment = /* glsl */ `
uniform vec3 uColor; uniform float uPower; uniform float uTime;
varying vec2 vUv;
void main(){
  float along = vUv.y;                                  // 0 = puits, 1 = bout du rayon
  float tip = 1.0 - smoothstep(0.7, 1.0, along);
  float pulse = 0.85 + 0.15*sin(along*120.0 - uTime*60.0);
  vec3 c = (uColor*2.6 + vec3(0.9)) * pulse * tip * uPower;
  gl_FragColor = vec4(c, 1.0);
}`;

const up = new THREE.Vector3(0, 1, 0);
const axisQuat = new THREE.Quaternion().setFromUnitVectors(up, SHAFT_DIR);

export function StationBeam({ radius, color, active }: { radius: number; color: string; active: boolean }) {
  const holder = useRef<THREE.Group>(null!);
  const beamMat = useRef<THREE.ShaderMaterial>(null!);
  const glow = useRef<THREE.Sprite>(null!);
  const state = useRef({ t: 0, wait: PERIOD - 5, firing: false });
  const uniforms = useMemo(() => ({ uColor: { value: new THREE.Color(color) }, uPower: { value: 0 }, uTime: { value: 0 } }), [color]);
  const glowTex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d')!; const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.25, 'rgba(255,255,255,.6)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }, []);
  const tmp = useMemo(() => ({ dir: new THREE.Vector3(), pos: new THREE.Vector3(), q: new THREE.Quaternion() }), []);

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    uniforms.uTime.value += d;
    const s = state.current;

    // l'axe du puits pointe-t-il vers l'extérieur du système ?
    holder.current.getWorldQuaternion(tmp.q);
    tmp.dir.copy(up).applyQuaternion(tmp.q);
    holder.current.getWorldPosition(tmp.pos);
    const outward = tmp.dir.dot(tmp.pos.normalize()) > 0.35;

    if (!s.firing) {
      s.wait += active ? d : 0;
      if (s.wait >= PERIOD && outward) { s.firing = true; s.t = 0; }
    } else {
      s.t += d;
      if (s.t > CHARGE + FIRE) { s.firing = false; s.wait = 0; }
    }
    const k = s.t;
    const charge = s.firing && k < CHARGE ? k / CHARGE : 0;
    const fire = s.firing && k >= CHARGE ? (k - CHARGE) / FIRE : -1;
    const power = fire < 0 ? 0 : Math.min(1, fire * 8) * (1 - Math.pow(fire, 4));
    uniforms.uPower.value = power;
    if (beamMat.current) {   // le matériau peut tenir sa propre copie des uniforms
      beamMat.current.uniforms.uPower.value = power;
      beamMat.current.uniforms.uTime.value = uniforms.uTime.value;
    }
    const g = Math.max(charge * charge, power);
    stationFx.glow = g;
    glow.current.scale.setScalar(radius * (0.2 + 0.9 * g));
    (glow.current.material as THREE.SpriteMaterial).opacity = g;
    holder.current.visible = g > 0.001;
  });

  return (
    <group quaternion={axisQuat}>
      <group ref={holder}>
        <sprite ref={glow} position={[0, radius * 0.78, 0]} raycast={() => null}>
          <spriteMaterial map={glowTex} color={new THREE.Color(color).multiplyScalar(2.5)} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </sprite>
        <mesh position={[0, radius * 0.72 + LENGTH / 2, 0]} raycast={() => null}>
          <cylinderGeometry args={[radius * 0.07, radius * 0.1, LENGTH, 16, 1, true]} />
          <shaderMaterial ref={beamMat} vertexShader={beamVertex} fragmentShader={beamFragment} uniforms={uniforms}
            transparent depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
