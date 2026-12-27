import { useMemo } from 'react';
import { Line } from '@react-three/drei';
import type { Platform } from '../data/platforms';
import { orbitPoints } from '../lib/orbit';
import { useSelection } from '../state/selection';

function Orbit({ p }: { p: Platform }) {
  const pts = useMemo(() => orbitPoints(p), [p]);
  const { selectedId, hoveredId } = useSelection();
  const on = selectedId === p.id || hoveredId === p.id;
  return (
    <Line points={pts} color={on ? p.planetColor : '#8A93A6'} lineWidth={on ? 1.2 : 0.8}
      transparent opacity={on ? 0.55 : 0.16} depthWrite={false} raycast={() => null} />
  );
}

export function Orbits({ platforms }: { platforms: Platform[] }) {
  return <>{platforms.map((p) => <Orbit key={p.id} p={p} />)}</>;
}
