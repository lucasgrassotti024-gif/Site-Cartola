import { ReactNode, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { useMuseumStore } from '../store';

interface SceneCanvasProps {
  children: ReactNode;
}

export function SceneCanvas({ children }: SceneCanvasProps) {
  const quality = useMuseumStore((s) => s.quality);
  const reducedEffects = useMuseumStore((s) => s.reducedEffects);

  const dpr: [number, number] =
    quality === 'high' ? [1, 2] : quality === 'medium' ? [1, 1.5] : [0.75, 1];

  return (
    <Canvas
      shadows={quality !== 'low'}
      dpr={dpr}
      camera={{ position: [0.2, 1.65, 9.6], fov: 56, near: 0.1, far: 260 }}
      gl={{ antialias: quality !== 'low', powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%' }}
    >
      <color attach="background" args={['#14101d']} />

      <Suspense fallback={null}>
        {children}
        {!reducedEffects && quality !== 'low' && (
          <EffectComposer>
            <Bloom
              intensity={0.55}
              luminanceThreshold={1.1}
              luminanceSmoothing={0.35}
              mipmapBlur
            />
            <Vignette eskil={false} offset={0.18} darkness={0.55} />
          </EffectComposer>
        )}
      </Suspense>
    </Canvas>
  );
}
