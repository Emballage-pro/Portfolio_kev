import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { noiseGLSL } from '../lib/noise';

export const HORIZON_RADIUS = 1;

/** Dégradé de température partagé : blanc chaud → ambre (#FFB867) → orange profond. */
const temperature = /* glsl */ `
vec3 temperature(float t){
  vec3 hot = vec3(1.0,0.96,0.86);
  vec3 amber = vec3(1.0,0.72,0.40);
  vec3 deep = vec3(0.95,0.32,0.10);
  vec3 c = mix(hot, amber, smoothstep(0.0,0.35,t));
  return mix(c, deep, smoothstep(0.35,1.0,t));
}`;

const diskVertex = /* glsl */ `
varying vec3 vLocal; varying vec3 vW; varying vec3 vTangent;
void main(){
  vLocal=position; vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz;
  vTangent = normalize(mat3(modelMatrix)*vec3(-position.y, position.x, 0.0));
  gl_Position=projectionMatrix*viewMatrix*w;
}`;

const diskFragment = /* glsl */ `
uniform float uTime; uniform float uInner; uniform float uOuter; uniform float uH; uniform float uSeed;
varying vec3 vLocal; varying vec3 vW; varying vec3 vTangent;
${noiseGLSL}
${temperature}
void main(){
  float r = length(vLocal.xy);
  float t = clamp((r-uInner)/(uOuter-uInner),0.0,1.0);
  float a = atan(vLocal.y, vLocal.x);
  // rotation différentielle : l'intérieur tourne plus vite (Kepler)
  float spin = uTime * 1.6 / pow(max(r,0.5), 1.5);
  vec2 polar = vec2(cos(a+spin), sin(a+spin)) * r;
  float streaks = fbm(vec3(polar*vec2(1.1), r*6.0 + uSeed));
  float fine = snoise(vec3(polar*4.0, uTime*0.1));
  float density = smoothstep(0.0,0.04,t) * pow(1.0-t, 2.2);
  density *= 0.25 + 1.1*smoothstep(-0.35,0.55,streaks) + 0.12*fine;
  // effet Doppler : le côté qui vient vers la caméra est plus brillant
  vec3 tangent = normalize(vTangent);
  vec3 V = normalize(cameraPosition - vW);
  float doppler = 1.0 + 0.85*dot(tangent, V);
  // épaisseur : chaque couche est une tranche du disque ; le disque s'évase vers l'extérieur
  float thick = 0.05 + 0.075*r;
  float slab = exp(-pow(uH/thick, 2.0));
  density *= slab;
  vec3 col = temperature(t) * density * doppler * 1.45 * 0.5;   // poids d'une tranche sur 15
  float alpha = clamp(density*0.6,0.0,1.0);
  gl_FragColor = vec4(col, alpha);
}`;

const haloVertex = /* glsl */ `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`;
const haloFragment = /* glsl */ `
uniform float uTime; uniform float uSize;
varying vec2 vUv;
${noiseGLSL}
${temperature}
void main(){
  vec2 p = (vUv-0.5)*uSize;          // en unités de rayon d'horizon
  float r = length(p);
  float a = atan(p.y,p.x);
  // anneau de photons : fin, net, très lumineux
  float photon = exp(-pow((r-1.06)/0.022,2.0)) * 0.95;
  // image lentillée de l'arrière du disque, enroulée au-dessus et au-dessous de l'ombre
  float lobe = pow(abs(sin(a)), 1.4);
  float swirl = 0.7 + 0.5*fbm(vec3(cos(a)*2.0, sin(a)*2.0, uTime*0.15 + r));
  float lensed = exp(-pow((r-1.3)/0.14,2.0)) * lobe * swirl * 1.0;
  // halo doux
  float glow = exp(-pow((r-1.0)/0.9,2.0)) * 0.06;
  float shadow = smoothstep(0.98,1.02,r);
  vec3 col = temperature(0.15)*photon + temperature(0.35)*lensed + vec3(1.0,0.6,0.35)*glow;
  col *= shadow;
  gl_FragColor = vec4(col, 1.0);
}`;

export function BlackHole({ timeScale }: { timeScale: number }) {
  const halo = useRef<THREE.ShaderMaterial>(null!);
  const inner = 1.55, outer = 5.3;
  // tranches du disque, de bas en haut : donnent du volume (disque plus épais, bords évasés)
  // 15 tranches très rapprochées, même motif : l'œil les lit comme un seul volume continu
  const LAYERS = Array.from({ length: 15 }, (_, i) => (i - 7) * 0.032);
  const layerUniforms = useMemo(() => LAYERS.map((h) => ({
    uTime: { value: 0 }, uInner: { value: inner }, uOuter: { value: outer }, uH: { value: h }, uSeed: { value: 0 },
  })), []);
  const layerMats = useRef<(THREE.ShaderMaterial | null)[]>([]);
  const haloUniforms = useMemo(() => ({ uTime: { value: 0 }, uSize: { value: 5 } }), []);

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05) * Math.max(timeScale, 0.2);
    layerUniforms.forEach((u, i) => {
      u.uTime.value += d;
      const m = layerMats.current[i];
      if (m) m.uniforms.uTime.value = u.uTime.value;   // le matériau peut tenir sa propre copie
    });
    haloUniforms.uTime.value += d;
    if (halo.current) halo.current.uniforms.uTime.value = haloUniforms.uTime.value;
  });

  return (
    <group rotation={[0.06, 0, 0.05]} scale={1.25}>
      {/* horizon des événements : occulte ce qui passe derrière */}
      <mesh>
        <sphereGeometry args={[HORIZON_RADIUS, 64, 64]} />
        <meshBasicMaterial color="#000000" />
      </mesh>
      {/* disque d'accrétion */}
      {LAYERS.map((h, i) => (
        <mesh key={h} rotation={[-Math.PI / 2, 0, 0]} position={[0, h, 0]} raycast={() => null}>
          <ringGeometry args={[inner * (1 + Math.abs(h) * 0.35), outer, 256, 8]} />
          <shaderMaterial ref={(m) => { layerMats.current[i] = m; }} vertexShader={diskVertex} fragmentShader={diskFragment}
            uniforms={layerUniforms[i]} transparent depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
        </mesh>
      ))}
      {/* anneau de photons et image lentillée, toujours face à la caméra */}
      <Billboard>
        <mesh raycast={() => null} renderOrder={-1}>
          <planeGeometry args={[5, 5]} />
          <shaderMaterial ref={halo} vertexShader={haloVertex} fragmentShader={haloFragment} uniforms={haloUniforms}
            transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      </Billboard>
    </group>
  );
}
