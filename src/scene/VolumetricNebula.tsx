import { useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useFBO } from '@react-three/drei';
import * as THREE from 'three';
import { tint } from '../state/tint';
import { PALETTES, type Palette } from './palettes';

/*
 * Nébuleuse volumétrique.
 *
 * Ce n'est ni une image ni un ciel peint : c'est un vrai nuage de gaz en 3D, calculé à chaque image
 * par lancer de rayons. Pour chaque pixel, on avance le long du rayon de la caméra à travers un champ
 * de densité (bruit fractal déformé), on accumule la lumière émise par le gaz et on l'atténue par
 * la poussière traversée. Quand la caméra tourne, les nappes proches défilent devant les lointaines :
 * la profondeur est réelle. Le gaz s'écoule lentement, et quelques étoiles chaudes l'éclairent de l'intérieur.
 *
 * Le calcul se fait dans une texture en demi-résolution (le gaz est flou par nature),
 * puis elle est étirée en fond d'écran derrière la scène.
 */

/** Étoiles chaudes enfouies dans le gaz : positions et teintes partagées avec les sprites visibles. */
export const EMBEDDED_STARS: { pos: [number, number, number]; color: string; power: number }[] = [
  // sources invisibles : elles réchauffent le gaz localement sans point lumineux visible
  { pos: [-95, 18, -150], color: '#9FF0D0', power: 0.7 },
  { pos: [130, -22, -70], color: '#7FD8E6', power: 0.6 },
  { pos: [40, 52, 165], color: '#E7A6C0', power: 0.5 },
  { pos: [-150, -35, 70], color: '#B8F5DE', power: 0.5 },
];

/*
 * Teintes du fond. Chaque préréglage : gaz profond, gaz moyen, crêtes chaudes, poches de contraste, vide.
 * Le choix se fait en direct dans la page (sélecteur « Teinte »), avec un fondu entre deux teintes.
 */
const KEYS = ['deep', 'mid', 'hot', 'cool', 'void'] as const;
const UNIFORM = { deep: 'uDeep', mid: 'uMid', hot: 'uHot', cool: 'uCool', void: 'uVoid' } as const;
function paletteUniforms(p: Palette) {
  const v = (c: readonly number[]) => ({ value: new THREE.Vector3(c[0], c[1], c[2]) });
  return { uDeep: v(p.deep), uMid: v(p.mid), uHot: v(p.hot), uCool: v(p.cool), uVoid: v(p.void) };
}

const vertex = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = position.xy*0.5+0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const fragment = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform mat4 uInvProj; uniform mat4 uCamWorld; uniform vec3 uCamPos;
uniform float uTime; uniform int uSteps;
uniform vec3 uStarPos[4]; uniform vec3 uStarCol[4];
uniform vec3 uDeep; uniform vec3 uMid; uniform vec3 uHot; uniform vec3 uCool; uniform vec3 uVoid;

// bruit de valeur 3D rapide (iq)
float hash(vec3 p){ p = fract(p*0.3183099 + 0.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(hash(i+vec3(0,0,0)), hash(i+vec3(1,0,0)), f.x), mix(hash(i+vec3(0,1,0)), hash(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i+vec3(0,0,1)), hash(i+vec3(1,0,1)), f.x), mix(hash(i+vec3(0,1,1)), hash(i+vec3(1,1,1)), f.x), f.y), f.z);
}
const mat3 R = mat3(0.00, 0.80, 0.60, -0.80, 0.36, -0.48, -0.60, -0.48, 0.64);
float fbm(vec3 p){ float a = 0.5, s = 0.0; for(int i=0;i<5;i++){ s += a*noise(p); p = R*p*2.03; a *= 0.5; } return s; }
float fbm3(vec3 p){ float a = 0.5, s = 0.0; for(int i=0;i<3;i++){ s += a*noise(p); p = R*p*2.03; a *= 0.5; } return s; }

// densité du gaz et de la poussière en un point du monde
void field(vec3 p, out float gas, out float dust, out float heat){
  float t = uTime;
  vec3 q = p*0.011;
  // déformation de domaine qui s'écoule lentement : le gaz « coule »
  vec3 w = vec3(fbm3(q + vec3(0.0, t*0.010, 0.0)), fbm3(q + vec3(5.2, 1.3 - t*0.008, 2.8)), fbm3(q + vec3(1.7, 9.2, 4.1 + t*0.009)));
  float n = fbm(q*1.6 + w*2.2 + vec3(t*0.004, 0.0, -t*0.003));
  float r = length(p);
  // le gaz habite une grande coquille autour du système, plus dense près du plan galactique
  float shell = smoothstep(38.0, 85.0, r) * (1.0 - smoothstep(210.0, 300.0, r));
  float plane = exp(-pow(p.y/(70.0 + 0.25*r), 2.0));
  // filaments : bruit « en crête », pour des nappes fines plutôt qu'un brouillard uniforme
  float ridge = 1.0 - abs(2.0*fbm3(q*4.0 + w*3.0 - vec3(0.0, t*0.012, 0.0)) - 1.0);
  gas = (smoothstep(0.5, 0.82, n) + 0.9*pow(ridge, 6.0)*smoothstep(0.38, 0.6, n)) * shell * mix(0.25, 1.0, plane);
  // couloirs de poussière : des filaments sombres qui absorbent la lumière
  float d = fbm3(q*3.2 + w*1.4 + 7.0);
  dust = smoothstep(0.5, 0.66, d) * shell * plane;
  heat = n + 0.25*(fbm3(q*0.5 + 3.0) - 0.5);   // grandes régions plus chaudes ou plus froides
}

void main(){
  vec4 v = uInvProj * vec4(vUv*2.0-1.0, 1.0, 1.0); v /= v.w;
  vec3 rd = normalize((uCamWorld * vec4(v.xyz, 0.0)).xyz);
  vec3 ro = uCamPos;

  vec3 col = vec3(0.0); float T = 1.0;
  float t = 30.0 + 6.0*hash(vec3(gl_FragCoord.xy, uTime));  // tramage : pas de strates visibles
  for (int i = 0; i < 64; i++){
    if (i >= uSteps || T < 0.03) break;
    vec3 p = ro + rd*t;
    float dt = 5.0 + t*0.03;
    float gas, dust, heat; field(p, gas, dust, heat);
    if (gas + dust > 0.002){
      // couleur de base : bleus profonds et violets, éclaircis là où le gaz est le plus chaud
      // palette froide et profonde (bleu nuit, bleu Signal, cyan), violet rare
      vec3 base = mix(uDeep, uMid, smoothstep(0.45, 0.72, heat));
      base = mix(base, uHot, smoothstep(0.7, 0.9, heat)*0.55);
      base = mix(base, uCool, smoothstep(0.55, 0.75, fbm3(p*0.004 + 11.0))*0.6);
      // éclairage par les étoiles enfouies (décroissance douce)
      vec3 lit = vec3(0.0);
      for (int k = 0; k < 4; k++){ vec3 dd = p - uStarPos[k]; lit += uStarCol[k] / (1.0 + dot(dd,dd)*0.00045); }
      // près d'une étoile, le gaz prend sa teinte : c'est là que naît la couleur chaude
      vec3 emission = base*0.8 + lit*(0.35 + 1.6*base);
      float a = gas*0.018 + dust*0.07;
      col += T * emission * gas * dt * 0.013 * (1.0 - dust*0.9);
      T *= exp(-a*dt);
    }
    t += dt;
    if (t > 420.0) break;
  }
  // fond : un noir bleuté, jamais un noir mort
  col += T * uVoid;
  gl_FragColor = vec4(col, 1.0);
}`;

const displayVertex = /* glsl */ `varying vec2 vUv; void main(){ vUv = position.xy*0.5+0.5; gl_Position = vec4(position.xy, 1.0, 1.0); }`;
const displayFragment = /* glsl */ `uniform sampler2D uTex; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(uTex, vUv).rgb, 1.0); }`;

export function VolumetricNebula({ quality, reduced }: { quality: 'high' | 'low'; reduced: boolean }) {
  const { size, viewport } = useThree();
  const scale = quality === 'high' ? 0.5 : 0.34;
  const w = Math.max(64, Math.round(size.width * Math.min(viewport.dpr, 1.5) * scale));
  const h = Math.max(64, Math.round(size.height * Math.min(viewport.dpr, 1.5) * scale));
  const fbo = useFBO(w, h, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });

  const { volScene, volCam, uniforms } = useMemo(() => {
    const uniforms = {
      uInvProj: { value: new THREE.Matrix4() }, uCamWorld: { value: new THREE.Matrix4() }, uCamPos: { value: new THREE.Vector3() },
      uTime: { value: 0 }, uSteps: { value: 40 },
      uStarPos: { value: EMBEDDED_STARS.map((s) => new THREE.Vector3(...s.pos)) },
      uStarCol: { value: EMBEDDED_STARS.map((s) => new THREE.Color(s.color).multiplyScalar(s.power)) },
      ...paletteUniforms(PALETTES[tint.get()]),
    };
    const volScene = new THREE.Scene();
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms, depthTest: false, depthWrite: false }));
    quad.frustumCulled = false;
    volScene.add(quad);
    return { volScene, volCam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), uniforms };
  }, []);
  const display = useMemo(() => ({ uTex: { value: fbo.texture } }), [fbo]);

  const target = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ gl, camera }, dt) => {
    // fondu vers la teinte choisie
    const pal = PALETTES[tint.get()];
    for (const k of KEYS) {
      const u = (uniforms as unknown as Record<string, { value: THREE.Vector3 }>)[UNIFORM[k]];
      u.value.lerp(target.set(pal[k][0], pal[k][1], pal[k][2]), 1 - Math.exp(-dt * 2.5));
    }
    uniforms.uTime.value += Math.min(dt, 0.05) * (reduced ? 0.15 : 1);
    uniforms.uSteps.value = quality === 'high' ? 44 : 26;
    camera.updateMatrixWorld();
    uniforms.uInvProj.value.copy(camera.projectionMatrixInverse);
    uniforms.uCamWorld.value.copy(camera.matrixWorld);
    uniforms.uCamPos.value.setFromMatrixPosition(camera.matrixWorld);
    const prev = gl.getRenderTarget();
    gl.setRenderTarget(fbo);
    gl.render(volScene, volCam);
    gl.setRenderTarget(prev);
  });

  return (
    <mesh frustumCulled={false} renderOrder={-100} raycast={() => null}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial vertexShader={displayVertex} fragmentShader={displayFragment} uniforms={display} depthTest={false} depthWrite={false} />
    </mesh>
  );
}

const glowVertex = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = position.xy; vec4 mv = modelViewMatrix*vec4(0.0,0.0,0.0,1.0); mv.xy += position.xy*28.0; gl_Position = projectionMatrix*mv; }`;
const glowFragment = /* glsl */ `
uniform vec3 uColor; uniform float uTime; uniform float uSeed;
varying vec2 vUv;
void main(){
  vec2 p = vUv; float r = length(p);
  float core = exp(-r*r*900.0)*6.0;            // cœur aveuglant (le bloom fait le halo)
  float halo = exp(-r*9.0)*0.35 + exp(-r*3.0)*0.08;
  float spikes = (exp(-abs(p.x)*260.0) + exp(-abs(p.y)*260.0)) * exp(-r*7.0) * 0.5;
  float flicker = 0.92 + 0.08*sin(uTime*1.7 + uSeed*10.0);
  vec3 c = (uColor*(halo + spikes)*flicker + vec3(1.0)*core) * smoothstep(0.5, 0.32, r);
  gl_FragColor = vec4(c, 1.0);
}`;

/** Les étoiles chaudes elles-mêmes : un cœur blanc, un halo coloré et de fines aigrettes. */
export function EmbeddedStars() {
  const mats = useMemo(() => EMBEDDED_STARS.map((s, i) => new THREE.ShaderMaterial({
    vertexShader: glowVertex, fragmentShader: glowFragment,
    uniforms: { uColor: { value: new THREE.Color(s.color).multiplyScalar(s.power) }, uTime: { value: 0 }, uSeed: { value: i * 1.7 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  })), []);
  useFrame((_, dt) => { for (const m of mats) m.uniforms.uTime.value += Math.min(dt, 0.05); });
  return (
    <group>
      {EMBEDDED_STARS.map((s, i) => (
        <mesh key={i} position={s.pos} material={mats[i]} frustumCulled={false} raycast={() => null}>
          <planeGeometry args={[1, 1]} />
        </mesh>
      ))}
    </group>
  );
}
