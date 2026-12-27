import { useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { Platform } from '../data/platforms';
import { noiseGLSL } from '../lib/noise';
import { orbitPosition } from '../lib/orbit';
import { orbitAngle } from '../lib/orbitClock';
import { live, selection, useSelection } from '../state/selection';
import { StationBeam, stationFx } from './StationBeam';
import { CityTowers } from './CityTowers';

const SURFACE_ID = { ice: 0, circuit: 1, ocean: 2 } as const;

const planetVertex = /* glsl */ `
uniform int uType;
varying vec3 vObj;
varying vec3 vNormalW;
varying vec3 vWorld;
void main(){
  vObj = normalize(position);
  vec3 pos = position;
  if (uType == 1) {
    // puits-canon : un vrai creux dans la géométrie, en gradins, profond d'un quart du rayon
    vec3 S = normalize(vec3(0.0, 0.35, 0.94));
    float ang = acos(clamp(dot(vObj, S), -1.0, 1.0));
    float k = 1.0 - smoothstep(0.0, 0.15, ang);            // 1 au centre, 0 au bord
    float steps = floor(k*5.0)/5.0;                          // gradins
    float depth = mix(k, steps, 0.6) * 0.3;
    pos *= 1.0 - depth * step(ang, 0.15);
  }
  vec4 w = modelMatrix * vec4(pos,1.0);
  vWorld = w.xyz;
  vNormalW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const planetFragment = /* glsl */ `
uniform vec3 uDark; uniform vec3 uMid; uniform vec3 uLight; uniform vec3 uAccent;
uniform int uType; uniform float uTime; uniform float uHighlight; uniform float uCharge;
varying vec3 vObj; varying vec3 vNormalW; varying vec3 vWorld;
${noiseGLSL}

// cellules de Voronoï 3D : distance au bord le plus proche (F2 - F1) et identifiant de cellule
vec3 hash3(vec3 p){ p = vec3(dot(p,vec3(127.1,311.7,74.7)), dot(p,vec3(269.5,183.3,246.1)), dot(p,vec3(113.5,271.9,124.6))); return fract(sin(p)*43758.5453); }
vec2 voronoi(vec3 x, out float id){
  vec3 n = floor(x); vec3 f = fract(x);
  float f1 = 8.0, f2 = 8.0; id = 0.0;
  for(int k=-1;k<=1;k++) for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){
    vec3 g = vec3(float(i),float(j),float(k));
    vec3 o = hash3(n+g);
    float d = dot(g+o-f, g+o-f);
    if(d<f1){ f2=f1; f1=d; id = dot(n+g, vec3(7.0,157.0,113.0)); } else if(d<f2){ f2=d; }
  }
  return vec2(sqrt(f1), sqrt(f2));
}

// rough : rugosité (0 = brillant) ; glow : lumière propre, visible surtout côté nuit
vec3 surface(vec3 p, out float rough, out vec3 glow){
  glow = vec3(0.0);
  if(uType==0){
    // Root-Me — lune de glace : banquise lisse parcourue de fissures cyan (comme Europe)
    float plates = fbm(p*1.8);
    vec3 c = mix(uMid, uLight, smoothstep(-0.3, 0.45, plates));
    float l1 = pow(1.0 - abs(snoise(p*3.2 + fbm(p*2.0)*0.6)), 22.0);
    float l2 = pow(1.0 - abs(snoise(p*6.0 + 4.0)), 40.0) * 0.35;
    float cracks = clamp(l1 + l2, 0.0, 1.0);
    c = mix(c, uDark, cracks*0.85);
    c *= 0.92 + 0.08*fbm(p*14.0);
    glow = uAccent * cracks * 0.55;              // les fissures luisent dans l'ombre
    rough = 0.35;
    return c;
  } else if(uType==1){
    // Hack The Box — planète-ville (œcuménopole) : quartiers gris acier, rues sombres,
    // autoroutes lumineuses vertes et millions de fenêtres côté nuit.
    float id; vec2 v = voronoi(p*4.2, id);                 // grands districts
    float highway = 1.0 - smoothstep(0.0, 0.018, v.y - v.x);
    float bid; vec2 b = voronoi(p*26.0, bid);               // pâtés de maisons
    float street = 1.0 - smoothstep(0.0, 0.05, b.y - b.x);
    float wid; vec2 w = voronoi(p*90.0, wid);               // tours et fenêtres
    float tower = fract(sin(wid)*43758.5);
    vec3 c = mix(uMid, uLight, 0.25 + 0.5*fract(bid*0.0137));   // toits de teintes variées
    c *= 0.75 + 0.35*tower;
    c = mix(c, uDark, street*0.25);   // rues à peine marquées : plus de fissures
    float pulse = 0.35 + 0.65*pow(0.5 + 0.5*sin(uTime*1.1 + fract(id*0.0173)*40.0), 3.0);
    // fenêtres : lumières chaudes et vertes, clignotement très lent
    float lit = step(0.86, tower) * (0.7 + 0.3*sin(uTime*0.3 + wid));
    vec3 windows = mix(vec3(1.0, 0.84, 0.58), uAccent, step(0.95, tower)) * lit;
    vec3 vein = mix(vec3(0.12, 0.62, 0.42), uAccent, pulse);
    glow = windows * 0.12;

    // puits-canon : un puits creusé dans la ville, en gradins, cœur qui s'illumine à la charge
    vec3 S = normalize(vec3(0.0, 0.35, 0.94));
    float ang = acos(clamp(dot(p, S), -1.0, 1.0));
    float pit = 1.0 - smoothstep(0.138, 0.155, ang);
    float apron = (1.0 - smoothstep(0.155, 0.21, ang)) * (1.0 - pit);
    float terraces = 0.5 + 0.5*sin(ang*120.0);
    vec3 tx = normalize(cross(S, vec3(1.0,0.0,0.0))); vec3 ty = cross(S, tx);
    float spokes = step(0.9, fract(atan(dot(p,ty), dot(p,tx))/6.2831*24.0));
    c = mix(c, uLight*0.9 - spokes*0.25, apron);          // esplanade claire autour du puits
    c = mix(c, uDark*(0.35 + 0.4*terraces), pit);         // gradins sombres
    float rings = pit * step(0.9, fract(ang*5.0/0.15));      // anneaux de lumière dans le puits
    float core = 1.0 - smoothstep(0.0, 0.05, ang);
    glow = mix(glow, vec3(0.0), pit*0.8) + uAccent*(rings*(0.4 + 1.6*uCharge) + core*(0.3 + 6.0*uCharge));
    rough = 0.6;
    return c;
  } else {
    // TryHackMe — monde-océan : mer bleu nuit, bancs de nuages blancs, cyclone rouge
    float lat = p.y;
    vec3 c = mix(uDark, uMid, smoothstep(-0.5, 0.6, fbm(p*2.5)));
    // nuages en bandes déformées, qui dérivent
    vec3 q = p + vec3(uTime*0.01, 0.0, 0.0);
    float bands = fbm(vec3(q.x*2.0, lat*6.0, q.z*2.0) + fbm(q*3.0)*1.2);
    float clouds = smoothstep(0.18, 0.62, bands) * 0.7;
    // cyclone : spirale autour d'un axe
    vec3 cc = normalize(vec3(0.55, 0.28, 0.79));
    float d = acos(clamp(dot(p, cc), -1.0, 1.0));
    vec3 tx = normalize(cross(cc, vec3(0.0,1.0,0.0))); vec3 ty = cross(cc, tx);
    float ang = atan(dot(p,ty), dot(p,tx));
    float spiral = 0.5 + 0.5*sin(ang*2.0 - d*18.0 + uTime*0.6 + fbm(p*6.0)*1.5);
    float eye = smoothstep(0.6, 0.0, d);
    float storm = eye * spiral;
    clouds = max(clouds*(1.0 - eye*0.8), storm);
    vec3 cloudCol = mix(uLight, uAccent*1.1, eye*0.85*smoothstep(0.04, 0.12, d));
    c = mix(c, cloudCol, clouds);
    c = mix(c, uAccent*0.6, smoothstep(0.06, 0.0, d)*0.8);   // œil du cyclone
    glow = uAccent * eye * spiral * 0.18;
    rough = mix(0.25, 1.0, clouds);              // l'océan brille, les nuages non
    return c;
  }
}

void main(){
  float rough; vec3 glow;
  vec3 base = surface(vObj, rough, glow);
  vec3 N = normalize(vNormalW);
  vec3 L = normalize(-vWorld);           // la lumière vient de l'astre central
  vec3 V = normalize(cameraPosition - vWorld);
  float ndl = dot(N,L);
  float day = smoothstep(-0.12, 0.45, ndl);
  vec3 H = normalize(L+V);
  float spec = pow(max(dot(N,H),0.0), 40.0) * (1.0-rough) * 0.6;
  vec3 warm = vec3(1.0,0.86,0.68);        // teinte chaude du disque d'accrétion
  vec3 col = base * ((uType==1 ? 0.11 : 0.035) + day*1.15) * warm + spec*warm;   // la ville est un peu éclairée par elle-même
  col += glow * (0.35 + 0.65*(1.0 - day));   // lumière propre, plus visible côté nuit
  // atmosphère sur le limbe
  float fres = pow(1.0 - max(dot(N,V),0.0), 3.0);
  col += (uType==1 ? vec3(0.56,0.64,0.74) : uAccent) * fres * (0.2 + 0.7*day) * (uType==1 ? 0.35 : 0.8);
  // survol / sélection
  col += uAccent * uHighlight * (uType==1 ? 0.0 : 0.08 + fres*0.6);
  gl_FragColor = vec4(col,1.0);
  #include <colorspace_fragment>
}`;

const atmoVertex = /* glsl */ `
varying vec3 vN; varying vec3 vW;
void main(){
  vec4 w = modelMatrix*vec4(position,1.0); vW=w.xyz;
  vN = normalize(mat3(modelMatrix)*normal);
  gl_Position = projectionMatrix*viewMatrix*w;
}`;
const atmoFragment = /* glsl */ `
uniform vec3 uAccent; uniform float uHighlight;
varying vec3 vN; varying vec3 vW;
void main(){
  vec3 V = normalize(cameraPosition - vW);
  vec3 L = normalize(-vW);
  float rim = pow(1.0 - abs(dot(normalize(vN), V)), 4.0);
  float lit = 0.25 + 0.75*smoothstep(-0.4,0.6,dot(normalize(vN),L));
  float a = rim * lit * (0.55 + uHighlight*0.6);
  gl_FragColor = vec4(uAccent * a * 1.4, a);
}`;

const ringVertex = /* glsl */ `
varying vec3 vLocal; varying vec3 vW;
void main(){ vLocal=position; vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const ringFragment = /* glsl */ `
uniform vec3 uColor; uniform float uInner; uniform float uOuter; uniform vec3 uPlanetPos; uniform float uPlanetR;
varying vec3 vLocal; varying vec3 vW;
${noiseGLSL}
void main(){
  float r = length(vLocal.xy);
  float t = (r - uInner)/(uOuter-uInner);
  float bands = 0.55 + 0.45*sin(t*70.0 + snoise(vec3(t*12.0,0.0,1.0))*2.0);
  float gaps = smoothstep(0.0,0.06,abs(t-0.62)) * smoothstep(0.0,0.03,abs(t-0.3));
  float edge = smoothstep(0.0,0.08,t)*smoothstep(1.0,0.85,t);
  float a = bands*gaps*edge*0.32;
  // ombre de la planète sur l'anneau (lumière depuis l'origine)
  vec3 L = normalize(-vW);
  vec3 toP = uPlanetPos - vW;
  float along = dot(toP, L);
  float dist = length(toP - L*along);
  float shadow = (along > 0.0) ? smoothstep(uPlanetR*0.92, uPlanetR*1.05, dist) : 1.0;
  vec3 col = uColor * (0.35 + 0.65*shadow) * bands;
  gl_FragColor = vec4(col*0.8, a*(0.35+0.65*shadow));
}`;

type Props = { platform: Platform; timeScale: number; quality: 'high' | 'low' };

export function Planet({ platform: p, timeScale, quality }: Props) {
  const group = useRef<THREE.Group>(null!);
  const body = useRef<THREE.Mesh>(null!);
  const bodyMat = useRef<THREE.ShaderMaterial>(null!);
  const scaleRef = useRef(1);
  const { selectedId, hoveredId } = useSelection();
  const selected = selectedId === p.id;
  const hovered = hoveredId === p.id;
  const seg = p.surface === 'circuit' ? (quality === 'high' ? 220 : 128) : quality === 'high' ? 96 : 48;

  const uniforms = useMemo(() => ({
    uDark: { value: new THREE.Color(p.planetPalette[0]) },
    uMid: { value: new THREE.Color(p.planetPalette[1]) },
    uLight: { value: new THREE.Color(p.planetPalette[2]) },
    uAccent: { value: new THREE.Color(p.planetColor) },
    uType: { value: SURFACE_ID[p.surface] },
    uTime: { value: 0 },
    uHighlight: { value: 0 },
    uCharge: { value: 0 },
  }), [p]);
  // la planète-ville a une brume gris-bleu (pollution lumineuse), pas un halo vert
  const atmoUniforms = useMemo(() => ({
    uAccent: p.surface === 'circuit' ? { value: new THREE.Color('#8FA3BC') } : uniforms.uAccent,
    uHighlight: uniforms.uHighlight,
  }), [uniforms, p.surface]);
  const ringUniforms = useMemo(() => ({
    uColor: { value: new THREE.Color('#8F9AA8').lerp(new THREE.Color(p.planetColor), 0.3) },
    uInner: { value: p.planetRadius * 1.45 },
    uOuter: { value: p.planetRadius * 2.4 },
    uPlanetPos: { value: new THREE.Vector3() },
    uPlanetR: { value: p.planetRadius },
  }), [p]);

  const world = useMemo(() => {
    const v = new THREE.Vector3();
    live.planetWorld.set(p.id, v);
    return v;
  }, [p.id]);

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    orbitPosition(p, orbitAngle(p), world);
    group.current.position.copy(world);
    body.current.rotation.y += p.rotationSpeed * d * Math.max(timeScale, 0.15);
    uniforms.uTime.value += d * Math.max(timeScale, 0.15);
    const targetH = selected ? 1 : hovered ? 0.7 : 0;
    uniforms.uHighlight.value = THREE.MathUtils.damp(uniforms.uHighlight.value, targetH, 6, d);
    scaleRef.current = THREE.MathUtils.damp(scaleRef.current, selected ? 1.15 : hovered ? 1.05 : 1, 5, d);
    group.current.scale.setScalar(scaleRef.current);
    uniforms.uCharge.value = p.surface === 'circuit' ? stationFx.glow : 0;
    if (bodyMat.current && bodyMat.current.uniforms !== uniforms) {
      for (const k of ['uTime', 'uHighlight', 'uCharge'] as const) bodyMat.current.uniforms[k].value = uniforms[k].value;
    }
    ringUniforms.uPlanetPos.value.copy(world);
    ringUniforms.uPlanetR.value = p.planetRadius * scaleRef.current;
  });

  const onOver = (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); selection.hover(p.id); document.body.style.cursor = 'pointer'; };
  const onOut = () => { selection.hover(null); document.body.style.cursor = ''; };
  const onClick = (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); selection.select(p.id); };

  return (
    <group ref={group}>
      <group rotation={[0, 0, p.axialTilt]}>
        <mesh ref={body} onPointerOver={onOver} onPointerOut={onOut} onClick={onClick}>
          <sphereGeometry args={[p.planetRadius, seg, seg]} />
          <shaderMaterial ref={bodyMat} vertexShader={planetVertex} fragmentShader={planetFragment} uniforms={uniforms} />
          {p.surface === 'circuit' && (
            <>
              <CityTowers radius={p.planetRadius} quality={quality} />
              <StationBeam radius={p.planetRadius} color={p.planetColor} active={timeScale > 0.5} />
            </>
          )}
        </mesh>
        <mesh scale={1.04} raycast={() => null}>
          <sphereGeometry args={[p.planetRadius, seg / 2, seg / 2]} />
          <shaderMaterial vertexShader={atmoVertex} fragmentShader={atmoFragment} uniforms={atmoUniforms}
            transparent depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.BackSide} />
        </mesh>
        {p.hasRings && (
          <mesh rotation={[-Math.PI / 2 + 0.08, 0, 0]} raycast={() => null}>
            <ringGeometry args={[p.planetRadius * 1.45, p.planetRadius * 2.4, 160, 1]} />
            <shaderMaterial vertexShader={ringVertex} fragmentShader={ringFragment} uniforms={ringUniforms}
              transparent depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
      <Html center position={[0, -p.planetRadius * 1.25 - 0.35, 0]} zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
        <span className={`planet-label${hovered || selected ? ' is-on' : ''}`} style={{ ['--accent' as string]: p.planetColor }}>
          {p.platformName}
        </span>
      </Html>
    </group>
  );
}
