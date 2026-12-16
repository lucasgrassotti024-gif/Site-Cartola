import { ReactNode, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { useMuseumStore } from '../store';

interface SceneCanvasProps {
  children: ReactNode;
}

export function SceneCanvas({ children }: SceneCanvasProps) {
  const quality = useMuseumStore((s) => s.quality);

  const dpr: [number, number] =
    quality === 'high' ? [1, 2] : quality === 'medium' ? [1, 1.5] : [0.75, 1];

  return (
    <Canvas
      shadows={quality !== 'low'}
      dpr={dpr}
      camera={{ position: [0, 1.65, 10], fov: 60, near: 0.1, far: 120 }}
      gl={{ antialias: quality !== 'low', powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%' }}
    >
      <color attach="background" args={['#0d0907']} />
      <fog attach="fog" args={['#140d09', 8, 36]} />

      <Suspense fallback={null}>{children}</Suspense>
    </Canvas>
  );
}
