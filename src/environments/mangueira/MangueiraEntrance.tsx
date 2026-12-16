import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { InteractiveObject } from '../../components/interactive/InteractiveObject';
import { InteractiveItem } from '../../core/types';
import { useMuseumStore } from '../../core/store';

const ITEMS: Record<string, InteractiveItem> = {
  mural: {
    id: 'mangueira-mural',
    kind: 'mural',
    title: 'Angenor de Oliveira — O Poeta da Mangueira',
    subtitle: '1908 – 1980',
    date: 'Década de 1920',
    description:
      'Cartola chegou ao Morro da Mangueira ainda jovem. Foi nas ladeiras e rodas de samba do morro que construiu sua identidade musical e ajudou a fundar a Estação Primeira de Mangueira.',
    source: 'Acervo Histórico / Espaço reservado para fotografia original',
    environment: 'mangueira',
  },
  bench: {
    id: 'mangueira-bench',
    kind: 'mural',
    title: 'O Verde e o Rosa da Estação Primeira',
    subtitle: 'Fundação em 28 de abril de 1928',
    date: '1928',
    description:
      'Ao lado de Carlos Cachaça, Zé Espinguela e outros bambas, Cartola escolheu as cores verde e rosa para representar a Estação Primeira de Mangueira.',
    source: 'História oficial da G.R.E.S. Estação Primeira de Mangueira',
    environment: 'mangueira',
  },
  station: {
    id: 'mangueira-station',
    kind: 'portal',
    title: 'Estação Primeira de Mangueira',
    subtitle: 'Entrada para a Exposição Biográfica',
    description:
      'A quadra e o morro da Mangueira são o coração da obra de Cartola. Continue explorando para conhecer sua trajetória cronológica.',
    environment: 'mangueira',
  },
};

// Casas coloridas nos morros ao fundo
const HILL_HOUSES: Array<{
  pos: [number, number, number];
  size: [number, number, number];
  color: string;
}> = [
  { pos: [-10, 4.5, -24], size: [4.2, 3.2, 3.5], color: '#8c3b4a' },
  { pos: [-5.5, 5.2, -26], size: [3.8, 3.6, 3.2], color: '#2b593f' },
  { pos: [-1, 6.0, -28], size: [4.4, 3.8, 3.5], color: '#b57c3c' },
  { pos: [4.5, 5.0, -25], size: [4.0, 3.4, 3.4], color: '#9e475b' },
  { pos: [9.5, 4.2, -23], size: [4.5, 3.0, 3.5], color: '#34664a' },
  { pos: [-8, 7.5, -30], size: [3.6, 3.0, 3.0], color: '#6b4c3b' },
  { pos: [2, 8.0, -31], size: [4.0, 3.2, 3.0], color: '#a65e46' },
];

export function MangueiraEntrance() {
  const reducedEffects = useMuseumStore((s) => s.reducedEffects);
  const petalsRef = useRef<THREE.Points>(null);
  const foliageRef = useRef<THREE.Group>(null);

  // Partículas sutis (pétalas/poeira dourada)
  const petalPositions = useMemo(() => {
    const count = 90;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 20;
      arr[i * 3 + 1] = Math.random() * 6 + 0.5;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 28 - 4;
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (foliageRef.current) {
      foliageRef.current.rotation.z = Math.sin(t * 0.8) * 0.025;
    }
    if (petalsRef.current && !reducedEffects) {
      const pos = petalsRef.current.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) - delta * 0.25;
        if (y < 0.1) y = 6.5;
        pos.setY(i, y);
        pos.setX(i, pos.getX(i) + Math.sin(t + i) * delta * 0.08);
      }
      pos.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Iluminação quente de fim de tarde */}
      <ambientLight intensity={0.4} color="#ffd5a8" />
      <directionalLight
        position={[8, 14, 10]}
        intensity={1.0}
        color="#ffdfb3"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      {/* Rua de paralelepípedo */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 44]} />
        <meshStandardMaterial color="#1f1814" roughness={0.92} metalness={0.05} />
      </mesh>

      {/* Calçadas laterais */}
      <mesh position={[-8.5, 0.12, -2]} receiveShadow>
        <boxGeometry args={[5, 0.24, 36]} />
        <meshStandardMaterial color="#2a211c" roughness={0.9} />
      </mesh>
      <mesh position={[8.5, 0.12, -2]} receiveShadow>
        <boxGeometry args={[5, 0.24, 36]} />
        <meshStandardMaterial color="#2a211c" roughness={0.9} />
      </mesh>

      {/* Escadaria ao fundo */}
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={i} position={[0, 0.15 + i * 0.22, -12 - i * 0.85]} receiveShadow castShadow>
          <boxGeometry args={[6.5, 0.25, 0.9]} />
          <meshStandardMaterial color="#2d231d" roughness={0.9} />
        </mesh>
      ))}

      {/* Muros laterais com textura quente */}
      <mesh position={[-10.8, 2.4, -2]} receiveShadow castShadow>
        <boxGeometry args={[0.8, 4.8, 36]} />
        <meshStandardMaterial color="#3b261d" roughness={0.95} />
      </mesh>
      <mesh position={[10.8, 2.4, -2]} receiveShadow castShadow>
        <boxGeometry args={[0.8, 4.8, 36]} />
        <meshStandardMaterial color="#36241c" roughness={0.95} />
      </mesh>

      {/* Casas coloridas no morro ao fundo */}
      {HILL_HOUSES.map((h, idx) => (
        <group key={idx} position={h.pos}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={h.size} />
            <meshStandardMaterial color={h.color} roughness={0.85} />
          </mesh>
          {/* Janelas iluminadas */}
          <mesh position={[0, 0.2, h.size[2] / 2 + 0.02]}>
            <planeGeometry args={[0.7, 0.8]} />
            <meshStandardMaterial
              color="#ffe099"
              emissive="#ffaa33"
              emissiveIntensity={0.9}
            />
          </mesh>
        </group>
      ))}

      {/* Postes de iluminação */}
      {[
        [-6.2, 4],
        [6.2, 4],
        [-6.2, -6],
        [6.2, -6],
      ].map(([x, z], idx) => (
        <group key={idx} position={[x, 0, z]}>
          <mesh position={[0, 2.0, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.09, 4.0, 8]} />
            <meshStandardMaterial color="#1a1614" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position={[0, 4.05, 0]}>
            <sphereGeometry args={[0.18, 12, 12]} />
            <meshStandardMaterial
              color="#ffe4a3"
              emissive="#ffaa33"
              emissiveIntensity={reducedEffects ? 0.6 : 1.4}
            />
          </mesh>
          {!reducedEffects && (
            <pointLight position={[0, 3.85, 0]} color="#ffb85c" intensity={3.2} distance={11} />
          )}
        </group>
      ))}

      {/* Árvores e flores com balanço sutil */}
      <group ref={foliageRef} position={[-8.8, 0, -4]}>
        <mesh position={[0, 1.8, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.28, 3.6, 8]} />
          <meshStandardMaterial color="#3b281c" roughness={0.95} />
        </mesh>
        <mesh position={[0, 3.8, 0]} castShadow>
          <dodecahedronGeometry args={[1.6, 1]} />
          <meshStandardMaterial color="#1e5631" roughness={0.85} />
        </mesh>
        <mesh position={[0.8, 3.4, 0.5]}>
          <dodecahedronGeometry args={[0.55, 0]} />
          <meshStandardMaterial color="#d84b7a" roughness={0.8} />
        </mesh>
      </group>

      {/* Partículas de pétalas */}
      {!reducedEffects && (
        <points ref={petalsRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[petalPositions, 3]}
            />
          </bufferGeometry>
          <pointsMaterial size={0.09} color="#e58ca8" transparent opacity={0.75} />
        </points>
      )}

      {/* Objeto Interativo 1: Mural de Cartola */}
      <InteractiveObject item={ITEMS.mural} position={[-10.3, 2.0, 3]}>
        <mesh castShadow>
          <boxGeometry args={[0.14, 2.2, 1.8]} />
          <meshStandardMaterial color="#2b1b12" roughness={0.75} />
        </mesh>
        <mesh position={[0.08, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.55, 1.95]} />
          <meshStandardMaterial color="#c9bba6" roughness={0.85} />
        </mesh>
      </InteractiveObject>

      {/* Objeto Interativo 2: Banco de Madeira com Bandeira e Chapéu */}
      <InteractiveObject item={ITEMS.bench} position={[7.4, 0.45, 1.5]}>
        {/* Assento e encosto */}
        <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.7, 0.1, 2.1]} />
          <meshStandardMaterial color="#4a2e1b" roughness={0.85} />
        </mesh>
        <mesh position={[0.3, 0.45, 0]} castShadow>
          <boxGeometry args={[0.08, 0.65, 2.1]} />
          <meshStandardMaterial color="#4a2e1b" roughness={0.85} />
        </mesh>
        {/* Bandeira Verde e Rosa */}
        <mesh position={[-0.05, 0.18, -0.45]} rotation={[0, 0.1, 0]}>
          <boxGeometry args={[0.5, 0.04, 0.9]} />
          <meshStandardMaterial color="#1e5631" roughness={0.8} />
        </mesh>
        <mesh position={[-0.05, 0.19, 0.0]} rotation={[0, 0.1, 0]}>
          <boxGeometry args={[0.5, 0.04, 0.45]} />
          <meshStandardMaterial color="#d84b7a" roughness={0.8} />
        </mesh>
        {/* Chapéu de Cartola */}
        <mesh position={[0, 0.22, 0.55]} castShadow>
          <cylinderGeometry args={[0.22, 0.26, 0.14, 16]} />
          <meshStandardMaterial color="#d8c7a8" roughness={0.8} />
        </mesh>
      </InteractiveObject>

      {/* Objeto Interativo 3: Fachada Estação Primeira de Mangueira ao fundo */}
      <InteractiveObject item={ITEMS.station} position={[0, 2.6, -19.5]} proximityDistance={6}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[7.5, 4.2, 1.2]} />
          <meshStandardMaterial color="#1e5631" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.3, 0.65]}>
          <planeGeometry args={[5.5, 2.2]} />
          <meshStandardMaterial color="#d84b7a" roughness={0.8} />
        </mesh>
      </InteractiveObject>
    </group>
  );
}
