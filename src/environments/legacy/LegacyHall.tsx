import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { InteractiveObject } from '../../components/interactive/InteractiveObject';
import { InteractiveItem } from '../../core/types';
import { useMuseumStore } from '../../core/store';

const LEGACY_PORTRAIT: InteractiveItem = {
  id: 'legacy-portrait',
  kind: 'photo',
  title: 'O Legado Eterno de Cartola',
  subtitle: 'Angenor de Oliveira (1908 – 1980)',
  date: 'Permanência',
  description:
    'Cartola partiu em 30 de novembro de 1980, mas sua poesia permanece viva na Estação Primeira de Mangueira, nas rodas de samba e na memória afetiva da música brasileira.',
  source: 'Acervo Histórico / Espaço reservado para grande retrato original',
  environment: 'legacy',
};

export function LegacyHall() {
  const setCurrentEnvironment = useMuseumStore((s) => s.setCurrentEnvironment);
  const reducedEffects = useMuseumStore((s) => s.reducedEffects);
  const particlesRef = useRef<THREE.Points>(null);

  const particlePositions = useMemo(() => {
    const count = 80;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 16;
      arr[i * 3 + 1] = Math.random() * 5.5 + 0.3;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 18;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (particlesRef.current && !reducedEffects) {
      const pos = particlesRef.current.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) + delta * 0.18;
        if (y > 6.0) y = 0.3;
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
    }
  });

  return (
    <group>
      <ambientLight intensity={0.28} color="#ffe0bd" />
      <pointLight position={[0, 5.2, -3]} intensity={3.2} color="#ffd788" distance={18} />

      {/* Piso contemplativo */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 24]} />
        <meshStandardMaterial color="#120c09" roughness={0.85} />
      </mesh>

      {/* Pilares em homenagem à Mangueira (Verde e Rosa) */}
      <mesh position={[-4.5, 2.5, -5]} castShadow>
        <cylinderGeometry args={[0.35, 0.4, 5, 16]} />
        <meshStandardMaterial color="#1e5631" roughness={0.8} />
      </mesh>
      <mesh position={[4.5, 2.5, -5]} castShadow>
        <cylinderGeometry args={[0.35, 0.4, 5, 16]} />
        <meshStandardMaterial color="#d84b7a" roughness={0.8} />
      </mesh>

      {/* Grande Retrato Central de Cartola */}
      <InteractiveObject item={LEGACY_PORTRAIT} position={[0, 2.5, -6.5]} proximityDistance={6}>
        <mesh castShadow>
          <boxGeometry args={[3.2, 4.0, 0.16]} />
          <meshStandardMaterial color="#3b2618" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0, 0.1]}>
          <planeGeometry args={[2.8, 3.6]} />
          <meshStandardMaterial color="#d8cbb8" roughness={0.85} />
        </mesh>
      </InteractiveObject>

      {/* Partículas douradas ascendentes */}
      {!reducedEffects && (
        <points ref={particlesRef}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[particlePositions, 3]} />
          </bufferGeometry>
          <pointsMaterial size={0.08} color="#e5c97b" transparent opacity={0.7} />
        </points>
      )}

      {/* Portal para retornar ao início (Mangueira) */}
      <group
        position={[0, 1.8, 9]}
        onClick={(e) => {
          e.stopPropagation();
          setCurrentEnvironment('mangueira');
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh>
          <boxGeometry args={[3.0, 3.4, 0.3]} />
          <meshStandardMaterial color="#1e5631" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0, -0.18]}>
          <planeGeometry args={[2.4, 2.8]} />
          <meshStandardMaterial color="#0d0907" emissive="#d4af37" emissiveIntensity={0.25} />
        </mesh>
      </group>
    </group>
  );
}
