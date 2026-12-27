import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { VolumetricNebula } from './VolumetricNebula';

const starVertex = /* glsl */ `
attribute float aSize; attribute float aSeed; attribute vec3 aColor;
uniform float uTime; uniform float uPixelRatio;
varying vec3 vColor; varying float vTw;
void main(){
  vec4 mv = modelViewMatrix*vec4(position,1.0);
  gl_Position = projectionMatrix*mv;
  float tw = 0.75 + 0.25*sin(uTime*(0.6+aSeed*1.8) + aSeed*40.0);
  vTw = tw; vColor = aColor;
  gl_PointSize = aSize * uPixelRatio * (300.0 / -mv.z);
}`;
const starFragment = /* glsl */ `
uniform float uOpacity;
varying vec3 vColor; varying float vTw;
void main(){
  vec2 c = gl_PointCoord-0.5;
  float d = length(c);
  float core = smoothstep(0.5,0.0,d);
  float a = (pow(core, 3.0)*1.4 + core*0.12) * vTw * uOpacity;
  gl_FragColor = vec4(vColor*a, a);
}`;

/** Une couche d'étoiles ou de poussières. */
function StarLayer({ count, rMin, rMax, size, flat = 0, opacity = 1, spin = 0, warm = 0.2, clusters = 0 }:
  { count: number; rMin: number; rMax: number; size: [number, number]; flat?: number; opacity?: number; spin?: number; warm?: number; clusters?: number }) {
  const ref = useRef<THREE.Points>(null!);
  const geo = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const seeds = new Float32Array(count);
    const cols = new Float32Array(count * 3);
    const cold = new THREE.Color('#C9D6FF'), white = new THREE.Color('#F2EEE6'), amber = new THREE.Color('#FFD2A0');
    const c = new THREE.Color();
    // amas : quelques centres autour desquels les étoiles se regroupent (distribution gaussienne)
    const centers = Array.from({ length: clusters }, () => {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(rMin + Math.random() * (rMax - rMin));
      v.y *= 0.5;
      return { v, spread: 6 + Math.random() * 12 };
    });
    const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
    for (let i = 0; i < count; i++) {
      if (clusters) {
        const c0 = centers[i % clusters];
        pos.set([c0.v.x + gauss() * c0.spread, c0.v.y + gauss() * c0.spread * 0.7, c0.v.z + gauss() * c0.spread], i * 3);
      } else {
        const r = rMin + Math.pow(Math.random(), 0.7) * (rMax - rMin);
        const th = Math.random() * Math.PI * 2;
        let ph = Math.acos(2 * Math.random() - 1);
        if (flat) ph = Math.PI / 2 + (Math.random() - 0.5) * flat;
        pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)], i * 3);
      }
      sizes[i] = size[0] + Math.pow(Math.random(), 6) * (size[1] - size[0]);
      seeds[i] = Math.random();
      const k = Math.random();
      c.copy(k < warm ? amber : k < 0.6 ? white : cold);
      cols.set([c.r, c.g, c.b], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    g.setAttribute('aColor', new THREE.BufferAttribute(cols, 3));
    return g;
  }, [count, rMin, rMax, size, flat, warm, clusters]);
  const uniforms = useMemo(() => ({
    uTime: { value: 0 }, uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) }, uOpacity: { value: opacity },
  }), [opacity]);
  useFrame((_, dt) => {
    uniforms.uTime.value += dt;
    if (spin) ref.current.rotation.y += spin * Math.min(dt, 0.05);
  });
  return (
    <points ref={ref} geometry={geo} raycast={() => null}>
      <shaderMaterial vertexShader={starVertex} fragmentShader={starFragment} uniforms={uniforms}
        transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

export function Space({ quality, reduced = false }: { quality: 'high' | 'low'; reduced?: boolean }) {
  const hi = quality === 'high';
  return (
    <group>
      <VolumetricNebula quality={quality} reduced={reduced} />
      {/* fond d'étoiles très dense et fin, pour ne jamais laisser de vide */}
      <StarLayer count={hi ? 14000 : 5000} rMin={200} rMax={380} size={[1.6, 6.5]} opacity={1.2} warm={0.35} />
      <StarLayer count={hi ? 4000 : 1600} rMin={70} rMax={190} size={[0.9, 3.6]} opacity={1.0} warm={0.35} />
      {/* étoiles proches : elles défilent vite quand la caméra tourne, ce qui donne la profondeur */}
      <StarLayer count={hi ? 900 : 400} rMin={28} rMax={65} size={[0.3, 1.1]} opacity={0.9} warm={0.3} />
      {/* amas d'étoiles accrochés dans la nébuleuse */}
      <StarLayer count={hi ? 2400 : 900} rMin={90} rMax={200} size={[0.9, 3.0]} opacity={1.1} warm={0.5} clusters={6} />
      {/* poussières cosmiques dans le plan du système */}
      <StarLayer count={hi ? 2600 : 900} rMin={2.5} rMax={22} size={[0.12, 0.5]} flat={0.18} opacity={0.3} spin={reduced ? 0.002 : 0.01} warm={0.55} />
    </group>
  );
}
