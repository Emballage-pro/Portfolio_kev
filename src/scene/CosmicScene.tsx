import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr, PerformanceMonitor } from '@react-three/drei';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import { useIsPresent } from 'motion/react';
import { useState } from 'react';
import type { Platform } from '../data/platforms';
import { useT } from '../i18n';
import { selection } from '../state/selection';
import { BlackHole } from './BlackHole';
import { CameraRig } from './CameraRig';
import { Orbits } from './Orbits';
import { Planet } from './Planet';
import { Space } from './Space';
import { Fleet } from './Fleet';
import { useFrame } from '@react-three/fiber';
import { stepOrbits } from '../lib/orbitClock';

/** Avance toutes les orbites une fois par image, avant que les planètes ne lisent leur position. */
function OrbitClock({ platforms, timeScale }: { platforms: Platform[]; timeScale: number }) {
  useFrame((_, dt) => stepOrbits(platforms, Math.min(dt, 0.05) * timeScale), -1);
  return null;
}

type Props = { platforms: Platform[]; quality: 'high' | 'low'; reduced: boolean; compact: boolean };

export function CosmicScene({ platforms, quality: initialQuality, reduced, compact }: Props) {
  const t = useT();
  const [quality, setQuality] = useState(initialQuality);
  const timeScale = reduced ? 0.15 : 1;
  // dès qu'on quitte la page, la scène se fige : la page suivante s'affiche sans attendre le rendu 3D
  const present = useIsPresent();
  const home: [number, number, number] = compact ? [0, 12, 36] : [0, 5.8, 25];
  return (
    <Canvas
      className="scene-canvas"
      frameloop={present ? 'always' : 'never'}
      camera={{ position: home, fov: compact ? 52 : 42, near: 0.1, far: 1000 }}
      dpr={quality === 'high' ? [1, 2] : [1, 1.5]}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
      onPointerMissed={() => selection.close()}
      aria-label={t.ctf.sceneAria}
    >
      <PerformanceMonitor onDecline={() => setQuality('low')} />
      <AdaptiveDpr pixelated={false} />
      <color attach="background" args={['#05060A']} />
      <Space quality={quality} reduced={reduced} />
      {!reduced && <Fleet quality={quality} />}
      {/* lumière du trou noir (disque d'accrétion) pour les objets en volume : immeubles de la planète-ville */}
      <pointLight position={[0, 0, 0]} intensity={3.2} decay={0} color="#FFE2B8" />
      <ambientLight intensity={0.08} />
      <BlackHole timeScale={timeScale} />
      <OrbitClock platforms={platforms} timeScale={timeScale} />
      <Orbits platforms={platforms} />
      {platforms.map((p) => <Planet key={p.id} platform={p} timeScale={timeScale} quality={quality} />)}
      <CameraRig platforms={platforms} home={home} reduced={reduced} />
      <EffectComposer multisampling={quality === 'high' ? 4 : 0}>
        <Bloom mipmapBlur intensity={quality === 'high' ? 0.85 : 0.6} luminanceThreshold={0.62} luminanceSmoothing={0.2} radius={0.7} />
        <Vignette offset={0.25} darkness={0.75} />
      </EffectComposer>
    </Canvas>
  );
}
