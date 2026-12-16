import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { InteractiveObject } from '../../components/interactive/InteractiveObject';
import { InteractiveItem } from '../../core/types';
import { useMuseumStore } from '../../core/store';

const SONG_ITEMS: Record<string, InteractiveItem> = {
  rose: {
    id: 'song-rose',
    kind: 'rose',
    title: 'As Rosas Não Falam',
    subtitle: 'Composição de Cartola (1976)',
    date: '1976',
    description:
      'Lançada no álbum "Cartola II" (1976), a canção nasceu de uma espera silenciosa por Dona Zica no jardim de casa. Tornou-se uma das obras-primas mais delicadas da música popular brasileira.',
    source: 'Álbum Cartola II (Discos Marcus Pereira, 1976)',
    environment: 'songs',
  },
  windmill: {
    id: 'song-windmill',
    kind: 'windmill',
    title: 'O Mundo é um Moinho',
    subtitle: 'Composição de Cartola (1976)',
    date: '1976',
    description:
      'Também presente no álbum "Cartola II", a música usa a metáfora do moinho para retratar a passagem do tempo, a transformação e os conselhos de quem já viveu as durezas da vida.',
    source: 'Álbum Cartola II (Discos Marcus Pereira, 1976)',
    environment: 'songs',
  },
  guitar: {
    id: 'song-guitar',
    kind: 'guitar',
    title: 'O Violão de Cartola',
    subtitle: 'Harmonia e poética do samba',
    description:
      'Cartola compunha com rigor melódico e harmônico incomum para sua época, unindo a cadência do samba de morro a modulações sofisticadas e letras de profunda sensibilidade.',
    source: 'Acervo Musical / Espaço reservado para registro histórico',
    environment: 'songs',
  },
};

export function SongsUniverse() {
  const setCurrentEnvironment = useMuseumStore((s) => s.setCurrentEnvironment);
  const bladesRef = useRef<THREE.Group>(null);
  const roseRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (bladesRef.current) {
      bladesRef.current.rotation.z -= delta * 0.45;
    }
    if (roseRef.current) {
      roseRef.current.rotation.y += delta * 0.25;
      roseRef.current.position.y = 1.65 + Math.sin(state.clock.elapsedTime * 1.4) * 0.04;
    }
  });

  return (
    <group>
      <ambientLight intensity={0.28} color="#ffd8b8" />
      <pointLight position={[-5, 4.5, 0]} intensity={2.8} color="#ff85a8" distance={12} />
      <pointLight position={[5, 5, -2]} intensity={2.6} color="#ffcf8c" distance={14} />

      {/* Piso escuro contemplativo */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[22, 26]} />
        <meshStandardMaterial color="#140e0b" roughness={0.85} />
      </mesh>

      {/* 1. A Rosa */}
      <InteractiveObject item={SONG_ITEMS.rose} position={[-5.2, 0, 1]}>
        {/* Pedestal */}
        <mesh position={[0, 0.6, 0]} castShadow>
          <cylinderGeometry args={[0.45, 0.55, 1.2, 16]} />
          <meshStandardMaterial color="#241812" roughness={0.8} />
        </mesh>
        <group ref={roseRef} position={[0, 1.65, 0]}>
          {/* Caule */}
          <mesh position={[0, -0.25, 0]}>
            <cylinderGeometry args={[0.025, 0.03, 0.55, 8]} />
            <meshStandardMaterial color="#1e5631" roughness={0.7} />
          </mesh>
          {/* Flor estilizada */}
          <mesh castShadow>
            <dodecahedronGeometry args={[0.22, 1]} />
            <meshStandardMaterial color="#d84b7a" roughness={0.5} />
          </mesh>
        </group>
      </InteractiveObject>

      {/* 2. O Moinho */}
      <InteractiveObject item={SONG_ITEMS.windmill} position={[5.2, 0, -2]}>
        {/* Torre do moinho */}
        <mesh position={[0, 1.6, 0]} castShadow>
          <cylinderGeometry args={[0.65, 1.05, 3.2, 12]} />
          <meshStandardMaterial color="#3b2b22" roughness={0.9} />
        </mesh>
        {/* Pás giratórias */}
        <group ref={bladesRef} position={[0, 2.7, 0.72]}>
          {[0, Math.PI / 2].map((angle, i) => (
            <mesh key={i} rotation={[0, 0, angle]} castShadow>
              <boxGeometry args={[0.16, 2.8, 0.05]} />
              <meshStandardMaterial color="#c4a678" roughness={0.75} />
            </mesh>
          ))}
        </group>
      </InteractiveObject>

      {/* 3. O Violão */}
      <InteractiveObject item={SONG_ITEMS.guitar} position={[0, 0, -5.5]}>
        <mesh position={[0, 0.55, 0]} castShadow>
          <boxGeometry args={[1.1, 1.1, 0.8]} />
          <meshStandardMaterial color="#241812" roughness={0.8} />
        </mesh>
        {/* Corpo e braço do violão */}
        <group position={[0, 1.45, 0]} rotation={[0.18, 0, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.32, 0.36, 0.14, 16]} />
            <meshStandardMaterial color="#6e3b1e" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.45, 0]} castShadow>
            <boxGeometry args={[0.09, 0.65, 0.06]} />
            <meshStandardMaterial color="#3b2010" roughness={0.7} />
          </mesh>
        </group>
      </InteractiveObject>

      {/* Portal para A Discografia */}
      <group
        position={[0, 1.8, -11]}
        onClick={(e) => {
          e.stopPropagation();
          setCurrentEnvironment('discography');
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh>
          <boxGeometry args={[3.2, 3.6, 0.3]} />
          <meshStandardMaterial color="#3b2618" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0, 0.18]}>
          <planeGeometry args={[2.6, 3.0]} />
          <meshStandardMaterial color="#0d0907" emissive="#d4af37" emissiveIntensity={0.3} />
        </mesh>
      </group>
    </group>
  );
}
