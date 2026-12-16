import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { InteractiveObject } from '../../components/interactive/InteractiveObject';
import { InteractiveItem } from '../../core/types';
import { useMuseumStore } from '../../core/store';

const ALBUMS: Array<{ item: InteractiveItem; position: [number, number, number] }> = [
  {
    position: [-5.5, 1.9, -2],
    item: {
      id: 'album-1974',
      kind: 'vinyl',
      title: 'Cartola (1974)',
      subtitle: 'Discos Marcus Pereira • Primeiro Álbum Solo',
      date: '1974',
      description:
        'Faixas principais: "Disfarça e Chora", "Sim", "Corra e Olhe o Céu", "Acontece", "Tive Sim", "O Sol Nascerá". Espaço reservado para capa original do LP.',
      source: 'Discos Marcus Pereira (1974)',
      environment: 'discography',
    },
  },
  {
    position: [-2, 1.9, -2],
    item: {
      id: 'album-1976',
      kind: 'vinyl',
      title: 'Cartola II (1976)',
      subtitle: 'Discos Marcus Pereira',
      date: '1976',
      description:
        'Reúne clássicos absolutos como "O Mundo é um Moinho", "As Rosas Não Falam", "Minha", "Sala de Recepção" e "Cordas de Aço". Espaço reservado para capa original do LP.',
      source: 'Discos Marcus Pereira (1976)',
      environment: 'discography',
    },
  },
  {
    position: [2, 1.9, -2],
    item: {
      id: 'album-1977',
      kind: 'vinyl',
      title: 'Verde Que Te Quero Rosa (1977)',
      subtitle: 'RCA Victor',
      date: '1977',
      description:
        'Inclui "Verde Que Te Quero Rosa", "Autonomia", "Nós Dois" e "Grande Deus". Espaço reservado para capa original do LP.',
      source: 'RCA Victor (1977)',
      environment: 'discography',
    },
  },
  {
    position: [5.5, 1.9, -2],
    item: {
      id: 'album-1979',
      kind: 'vinyl',
      title: 'Cartola 70 Anos (1979)',
      subtitle: 'RCA Victor',
      date: '1979',
      description:
        'Último álbum de estúdio lançado em vida por Cartola, celebrando suas sete décadas com composições como "O Inverno do Meu Tempo" e "Festa da Vinda".',
      source: 'RCA Victor (1979)',
      environment: 'discography',
    },
  },
];

const VITROLA_ITEM: InteractiveItem = {
  id: 'discography-vitrola',
  kind: 'vitrola',
  title: 'Vitrola de Acervo',
  subtitle: 'Sistema de Áudio Integrado',
  description:
    'Espaço preparado para reprodução de trechos autorizados das gravações originais de Cartola, respeitando os direitos autorais e condições de disponibilização.',
  source: 'Acervo Fonográfico',
  environment: 'discography',
};

export function DiscographyRoom() {
  const setCurrentEnvironment = useMuseumStore((s) => s.setCurrentEnvironment);
  const discRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (discRef.current) {
      discRef.current.rotation.y += delta * 1.2;
    }
  });

  return (
    <group>
      <ambientLight intensity={0.35} color="#ffe0bd" />
      <pointLight position={[0, 4.5, 1]} intensity={2.8} color="#ffcf8c" distance={16} />

      {/* Piso */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 22]} />
        <meshStandardMaterial color="#1c120c" roughness={0.8} />
      </mesh>

      {/* Prateleira de madeira ao fundo */}
      <mesh position={[0, 1.6, -2.5]} castShadow receiveShadow>
        <boxGeometry args={[14.5, 0.18, 1.0]} />
        <meshStandardMaterial color="#4a2e1b" roughness={0.75} />
      </mesh>

      {/* Discos / Capas em exposição */}
      {ALBUMS.map((album) => (
        <InteractiveObject
          key={album.item.id}
          item={album.item}
          position={album.position}
          proximityDistance={4.5}
        >
          <mesh castShadow>
            <boxGeometry args={[1.35, 1.35, 0.08]} />
            <meshStandardMaterial color="#2a1d17" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0, 0.05]}>
            <planeGeometry args={[1.2, 1.2]} />
            <meshStandardMaterial color="#d8cbb8" roughness={0.85} />
          </mesh>
        </InteractiveObject>
      ))}

      {/* Vitrola 3D no centro */}
      <InteractiveObject item={VITROLA_ITEM} position={[0, 0, 2.5]}>
        <mesh position={[0, 0.55, 0]} castShadow>
          <boxGeometry args={[1.2, 1.1, 1.0]} />
          <meshStandardMaterial color="#3b2416" roughness={0.7} />
        </mesh>
        <mesh ref={discRef} position={[0, 1.13, 0]}>
          <cylinderGeometry args={[0.38, 0.38, 0.02, 24]} />
          <meshStandardMaterial color="#0d0d0d" roughness={0.3} metalness={0.4} />
        </mesh>
      </InteractiveObject>

      {/* Portal para O Legado */}
      <group
        position={[0, 1.8, -8.5]}
        onClick={(e) => {
          e.stopPropagation();
          setCurrentEnvironment('legacy');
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
          <meshStandardMaterial color="#1e5631" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0, 0.18]}>
          <planeGeometry args={[2.6, 3.0]} />
          <meshStandardMaterial color="#0d0907" emissive="#d4af37" emissiveIntensity={0.3} />
        </mesh>
      </group>
    </group>
  );
}
