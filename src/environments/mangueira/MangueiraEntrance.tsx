import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { InteractiveObject } from '../../components/interactive/InteractiveObject';
import { InteractiveItem } from '../../core/types';
import { useMuseumStore } from '../../core/store';
import {
  cobbleTextures,
  letteringTexture,
  lightTrailTexture,
  muralTexture,
  photoTexture,
  plaqueTexture,
  plasterTexture,
  stationSignTexture,
  stoneTexture,
  woodTexture,
} from '../../core/assets/canvasTextures';
import { Backdrop } from './Backdrop';
import {
  BenchWithFlag,
  FallingPetals,
  Foliage,
  FoliageVolume,
  GroundPetals,
  RoseBush,
  WallLantern,
  Windmill,
} from './MangueiraProps';

// ---------------------------------------------------------------------------
// Conteúdo curatorial dos pontos de interação
// ---------------------------------------------------------------------------
const ITEMS: Record<string, InteractiveItem> = {
  mural: {
    id: 'mangueira-mural',
    kind: 'mural',
    title: 'Angenor de Oliveira, o Cartola',
    subtitle: '11/10/1908 – 30/11/1980',
    date: 'Fotografia de 1971',
    description:
      'Nascido no Catete, Angenor de Oliveira mudou-se ainda menino para o Morro da Mangueira. Foi ali, entre as rodas de samba do morro, que se tornou compositor — e onde ajudou a fundar, em 1928, a Estação Primeira de Mangueira.',
    source: '"Músico Cartola", José Vasco, 1971 — Domínio público, via Wikimedia Commons.',
    imageUrl: '/archive/cartola-1971.jpg',
    environment: 'mangueira',
  },
  framed: {
    id: 'mangueira-framed',
    kind: 'photo',
    title: 'Cartola e o violão',
    subtitle: 'Retrato de outubro de 1970',
    date: '1970',
    description:
      'Cartola com seu violão, poucos anos antes de gravar o primeiro LP solo (1974), aos 65 anos. Sua obra, até então conhecida sobretudo na voz de outros intérpretes, finalmente ganhava sua própria voz em disco.',
    source: '"Cartola, 1970" — Autor desconhecido, Domínio público, via Wikimedia Commons.',
    imageUrl: '/archive/cartola-1970.jpg',
    environment: 'mangueira',
  },
  bench: {
    id: 'mangueira-bench',
    kind: 'mural',
    title: 'O verde e o rosa',
    subtitle: 'G.R.E.S. Estação Primeira de Mangueira',
    date: '28 de abril de 1928',
    description:
      'A tradição atribui a Cartola a escolha das cores verde e rosa da escola, inspiradas no Rancho Arrepiados, das Laranjeiras de sua infância. Ele também foi o primeiro diretor de harmonia da Mangueira.',
    source: 'Verbete "Cartola" — Dicionário Cravo Albin da MPB; história oficial da G.R.E.S. Estação Primeira de Mangueira.',
    environment: 'mangueira',
  },
  rose: {
    id: 'mangueira-rose',
    kind: 'rose',
    title: 'A Rosa',
    subtitle: '"As Rosas Não Falam" (Cartola)',
    date: '1976',
    description:
      'A rosa está no centro de uma das canções mais conhecidas de Cartola, "As Rosas Não Falam", lançada no LP "Cartola" de 1976 (Discos Marcus Pereira). Mais adiante, no Universo das Canções, a rosa ganha um espaço próprio.',
    source: 'LP "Cartola" (1976), Discos Marcus Pereira.',
    environment: 'mangueira',
  },
  windmill: {
    id: 'mangueira-windmill',
    kind: 'windmill',
    title: 'O Moinho',
    subtitle: '"O Mundo É um Moinho" (Cartola)',
    date: '1976',
    description:
      'Em "O Mundo É um Moinho", Cartola usa a imagem do moinho para falar da vida que tritura sonhos — um conselho a quem parte cedo demais em busca do mundo. A canção integra o LP "Cartola" de 1976.',
    source: 'LP "Cartola" (1976), Discos Marcus Pereira.',
    environment: 'mangueira',
  },
  station: {
    id: 'mangueira-station',
    kind: 'mural',
    title: 'Estação Primeira de Mangueira',
    subtitle: 'Fundada em 28 de abril de 1928',
    description:
      'O nome "Estação Primeira" remete à estação de trem da Mangueira, a primeira parada com samba a partir da Central do Brasil. Cartola esteve entre os fundadores da escola, ao lado de nomes como Carlos Cachaça e Saturnino Gonçalves.',
    source: 'História oficial da G.R.E.S. Estação Primeira de Mangueira.',
    environment: 'mangueira',
  },
  stairs: {
    id: 'mangueira-portal',
    kind: 'portal',
    title: 'Subir o morro',
    subtitle: 'A Vida de Cartola — exposição biográfica',
    description:
      'No alto da escadaria começa a exposição sobre a trajetória de Cartola: da infância no Catete à consagração tardia nos anos 1970.',
    environment: 'mangueira',
  },
};

// ---------------------------------------------------------------------------
// Volumes de buganvília e folhagens que emolduram a rua
// ---------------------------------------------------------------------------
const FOLIAGE: FoliageVolume[] = [
  // topo do muro esquerdo, caindo sobre a rua
  { center: [-2.9, 5.4, 7.5], size: [1.3, 0.9, 2.6], flowers: 650, leaves: 500 },
  { center: [-2.8, 5.2, 2.5], size: [1.2, 0.9, 2.2], flowers: 480, leaves: 420 },
  { center: [-2.9, 5.0, -2.5], size: [0.9, 0.7, 2.4], flowers: 300, leaves: 300 },
  { center: [-2.9, 4.8, -7.0], size: [0.8, 0.6, 2.0], flowers: 200, leaves: 220 },
  // cascata sobre o mural
  { center: [-3.0, 4.3, 8.4], size: [0.4, 1.1, 0.9], flowers: 260, leaves: 160 },
  { center: [-3.0, 4.4, 3.8], size: [0.35, 0.7, 0.8], flowers: 160, leaves: 120 },
  // galhos atravessando o alto do quadro
  { center: [-0.8, 6.6, 6.5], size: [2.2, 0.6, 1.2], flowers: 240, leaves: 520 },
  { center: [1.6, 6.9, 4.0], size: [2.0, 0.6, 1.6], flowers: 40, leaves: 520 },
  // árvore do lado direito, atrás da rosa
  { center: [4.6, 2.6, -1.2], size: [1.6, 1.6, 1.6], flowers: 0, leaves: 900 },
  { center: [3.6, 1.6, -4.2], size: [1.0, 1.1, 1.2], flowers: 0, leaves: 420 },
];

// ---------------------------------------------------------------------------
// Caminho de luz que convida a explorar
// ---------------------------------------------------------------------------
function LightTrail() {
  const tex = lightTrailTexture();
  const reduced = useMuseumStore((s) => s.reducedEffects);
  const ringRef = useRef<THREE.Mesh>(null);
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      [
        [0.2, 8.5],
        [-0.5, 6.0],
        [0.5, 3.2],
        [-0.3, 0.2],
        [0.4, -3.0],
        [-0.1, -6.5],
        [0.0, -9.2],
      ].map(([x, z]) => new THREE.Vector3(x, 0.035, z))
    );
    return new THREE.TubeGeometry(curve, 160, 0.018, 6, false);
  }, []);

  useFrame(({ clock }, dt) => {
    if (!reduced) tex.offset.x -= dt * 0.35;
    if (ringRef.current) {
      const s = 1 + Math.sin(clock.elapsedTime * 2) * 0.12;
      ringRef.current.scale.set(s, s, s);
    }
  });

  return (
    <group>
      <mesh geometry={geo}>
        <meshBasicMaterial
          color={[3.2, 2.3, 1.3]}
          alphaMap={tex}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={ringRef} position={[0.5, 0.04, 3.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.1, 0.14, 32]} />
        <meshBasicMaterial color={[3, 2.2, 1.2]} toneMapped={false} transparent opacity={0.9} />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------------------------
// Escadaria que sobe o morro
// ---------------------------------------------------------------------------
export const STAIRS = { startZ: -9.5, endZ: -15.5, height: 2.4, halfWidth: 1.35 };

function Stairs() {
  const stone = stoneTexture('stairs', '#3e3630');
  const steps = 12;
  const depth = (STAIRS.startZ - STAIRS.endZ) / steps;
  const rise = STAIRS.height / steps;
  return (
    <group>
      {Array.from({ length: steps }).map((_, i) => (
        <mesh
          key={i}
          position={[0, (rise * (i + 1)) / 2, STAIRS.startZ - depth * (i + 0.5)]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[STAIRS.halfWidth * 2, rise * (i + 1), depth]} />
          <meshStandardMaterial map={stone} roughness={0.85} />
        </mesh>
      ))}
      {/* patamar */}
      <mesh position={[0, STAIRS.height / 2, STAIRS.endZ - 2]} receiveShadow>
        <boxGeometry args={[STAIRS.halfWidth * 2 + 2, STAIRS.height, 4]} />
        <meshStandardMaterial map={stone} roughness={0.85} />
      </mesh>
      {/* corrimãos */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * (STAIRS.halfWidth - 0.08), STAIRS.height / 2 + 0.95, (STAIRS.startZ + STAIRS.endZ) / 2]}
          rotation={[Math.atan2(STAIRS.height, STAIRS.startZ - STAIRS.endZ), 0, 0]}
        >
          <boxGeometry args={[0.04, 0.04, 6.5]} />
          <meshStandardMaterial color="#1a1513" metalness={0.6} roughness={0.5} />
        </mesh>
      ))}
      {/* lâmpada no topo */}
      <mesh position={[1.6, 4.1, STAIRS.endZ - 0.8]}>
        <sphereGeometry args={[0.1, 10, 10]} />
        <meshBasicMaterial color={[5, 3.4, 1.6]} toneMapped={false} />
      </mesh>
      <pointLight position={[1.6, 3.9, STAIRS.endZ - 0.6]} color="#ffb060" intensity={6} distance={9} decay={1.6} />
    </group>
  );
}

// ---------------------------------------------------------------------------
// Casas ao fim da rua (próximas, com janelas acesas)
// ---------------------------------------------------------------------------
function NearHouse({
  position,
  size,
  color,
  rotationY = 0,
  windows = [],
}: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  rotationY?: number;
  windows?: Array<[number, number, boolean]>;
}) {
  const wall = plasterTexture(`house-${color}`, color, ['#ffffff', '#3a2a22', color], [1, 1], color.charCodeAt(1) * 13);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh castShadow receiveShadow position={[0, size[1] / 2, 0]}>
        <boxGeometry args={size} />
        <meshStandardMaterial map={wall} roughness={0.95} />
      </mesh>
      {windows.map(([x, y, lit], i) => (
        <mesh key={i} position={[x, y, size[2] / 2 + 0.01]}>
          <planeGeometry args={[0.6, 0.8]} />
          {lit ? (
            <meshBasicMaterial color={[2.6, 1.7, 0.8]} toneMapped={false} />
          ) : (
            <meshStandardMaterial color="#1a1411" roughness={0.6} />
          )}
        </mesh>
      ))}
    </group>
  );
}

function PortalMarker() {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime;
    ref.current.position.y = 1.2 + Math.sin(t * 1.6) * 0.06;
    ref.current.rotation.y = t * 0.6;
  });
  return (
    <group ref={ref}>
      <mesh>
        <torusGeometry args={[0.16, 0.012, 8, 40]} />
        <meshBasicMaterial color={[4, 3, 1.6]} toneMapped={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.05, 12, 12]} />
        <meshBasicMaterial color={[5, 3.8, 2]} toneMapped={false} />
      </mesh>
      <pointLight color="#ffc070" intensity={2.5} distance={4} decay={1.6} />
    </group>
  );
}

// ---------------------------------------------------------------------------
// Ambiente 01 — A Chegada à Mangueira
// ---------------------------------------------------------------------------
export function MangueiraEntrance() {
  const reducedEffects = useMuseumStore((s) => s.reducedEffects);
  const quality = useMuseumStore((s) => s.quality);

  const cobble = cobbleTextures([5, 14]);
  const leftWall = plasterTexture('left', '#8a4f5c', ['#c25f7c', '#d77b95', '#2f5a43', '#3e6b51', '#b48a5c'], [3, 1], 2);
  const rightWall = plasterTexture('right', '#b59d8c', ['#d8c3b0', '#c46a86', '#6b7f5f'], [2, 1], 6);
  const curbStone = stoneTexture('curb', '#3b3530');
  const door = woodTexture('door', '#3a2414');
  const mural = muralTexture();
  const framed = photoTexture('/archive/cartola-1970.jpg');
  const lettering = letteringTexture();
  const station = stationSignTexture();
  const plaqueMoinho = plaqueTexture(
    'moinho',
    'O Moinho',
    '"O Mundo É um Moinho" é uma das canções mais conhecidas de Cartola. Nela, o moinho é a imagem da vida que tritura sonhos e ilusões.',
    true
  );
  const plaqueRosa = plaqueTexture(
    'rosa',
    'A Rosa',
    'Em "As Rosas Não Falam", a rosa é testemunha muda do amor. Um dos símbolos mais lembrados da obra de Cartola.'
  );

  return (
    <group>
      <fog attach="fog" args={['#3b2c42', 14, 120]} />
      <color attach="background" args={['#1a1424']} />

      {/* Luz de entardecer: céu violeta e reflexos quentes */}
      <hemisphereLight args={['#8d7dbb', '#3a2418', 0.55]} />
      <directionalLight
        position={[-12, 18, -30]}
        intensity={0.55}
        color="#c9a0d8"
        castShadow={quality !== 'low'}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
        shadow-bias={-0.0005}
      />

      <Backdrop />

      {/* Rua de paralelepípedos molhados */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1]} receiveShadow>
        <planeGeometry args={[14, 40]} />
        <meshStandardMaterial
          map={cobble.map}
          bumpMap={cobble.bumpMap}
          bumpScale={2.2}
          roughness={0.42}
          metalness={0.18}
          color="#c8b8a8"
        />
      </mesh>

      {/* Meio-fio direito e degrau junto ao muro esquerdo */}
      <mesh position={[2.95, 0.12, -0.5]} receiveShadow castShadow>
        <boxGeometry args={[0.5, 0.24, 18]} />
        <meshStandardMaterial map={curbStone} roughness={0.85} />
      </mesh>
      <mesh position={[-3.05, 0.1, -0.5]} receiveShadow>
        <boxGeometry args={[0.45, 0.2, 22]} />
        <meshStandardMaterial map={curbStone} roughness={0.85} />
      </mesh>

      {/* ------------------------- LADO ESQUERDO ------------------------- */}
      <mesh position={[-3.7, 2.8, -0.5]} receiveShadow castShadow>
        <boxGeometry args={[1.0, 5.6, 22]} />
        <meshStandardMaterial map={leftWall} roughness={0.95} />
      </mesh>

      {/* Mural com fotografia real de Cartola */}
      <InteractiveObject item={ITEMS.mural} position={[-3.18, 2.95, 6.1]} proximityDistance={6}>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[4.4, 3.56]} />
          <meshStandardMaterial map={mural} roughness={0.92} />
        </mesh>
      </InteractiveObject>

      {/* Quadro emoldurado */}
      <InteractiveObject item={ITEMS.framed} position={[-3.12, 2.35, 2.75]} proximityDistance={5}>
        <group rotation={[0, Math.PI / 2, 0]}>
          <mesh castShadow>
            <boxGeometry args={[1.62, 1.22, 0.08]} />
            <meshStandardMaterial color="#8a6a2e" metalness={0.75} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0, 0.03]}>
            <boxGeometry args={[1.48, 1.08, 0.04]} />
            <meshStandardMaterial color="#3b2a14" metalness={0.4} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.055]}>
            <planeGeometry args={[1.38, 0.998]} />
            <meshStandardMaterial map={framed} roughness={0.6} />
          </mesh>
        </group>
      </InteractiveObject>

      {/* Frases pintadas */}
      <mesh position={[-3.185, 2.3, 1.0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.25, 1.9]} />
        <meshStandardMaterial map={lettering} roughness={0.95} />
      </mesh>

      {/* Portas de madeira */}
      {[-1.4, -5.8].map((z) => (
        <group key={z} position={[-3.17, 1.15, z]} rotation={[0, Math.PI / 2, 0]}>
          <mesh>
            <planeGeometry args={[1.0, 2.2]} />
            <meshStandardMaterial map={door} roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.2, 0.01]}>
            <planeGeometry args={[1.15, 0.12]} />
            <meshStandardMaterial color="#2a1c12" />
          </mesh>
        </group>
      ))}

      {/* Lampião principal sobre o quadro */}
      <WallLantern position={[-3.2, 3.75, 3.9]} intensity={quality === 'low' ? 6 : 10} />

      {/* Luzes de chão (uplights) junto ao muro */}
      {[0.1, -3.6].map((z) => (
        <group key={z} position={[-2.75, 0.22, z]}>
          <mesh>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshBasicMaterial color={[4, 2.8, 1.4]} toneMapped={false} />
          </mesh>
          {!reducedEffects && (
            <pointLight position={[-0.2, 0.3, 0]} color="#ffb366" intensity={2.5} distance={3.5} decay={1.8} />
          )}
        </group>
      ))}

      {/* Banco com a bandeira e o chapéu */}
      <InteractiveObject item={ITEMS.bench} position={[-3.05, 0.2, 7.0]} proximityDistance={3.8}>
        <BenchWithFlag />
      </InteractiveObject>

      {/* ------------------------- LADO DIREITO -------------------------- */}

      {/* Moinho, voltado para a rua */}
      <group position={[4.9, 0, 3.0]} rotation={[0, -0.75, 0]}>
        <Windmill />
      </group>

      {/* Placa "O Moinho" fixada no moinho */}
      <InteractiveObject item={ITEMS.windmill} position={[3.45, 2.75, 4.25]} proximityDistance={5}>
        <group rotation={[0, -0.75, 0]}>
          <mesh>
            <boxGeometry args={[1.42, 1.85, 0.06]} />
            <meshStandardMaterial color="#1d1915" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0, 0.035]}>
            <planeGeometry args={[1.35, 1.76]} />
            <meshStandardMaterial
              map={plaqueMoinho}
              roughness={0.8}
              emissive="#ffffff"
              emissiveMap={plaqueMoinho}
              emissiveIntensity={0.08}
            />
          </mesh>
        </group>
        <pointLight position={[-0.6, -0.6, 0.9]} color="#ffb870" intensity={3.2} distance={3.2} decay={1.6} />
      </InteractiveObject>

      {/* Canteiro com a roseira e a placa "A Rosa" */}
      <mesh position={[3.4, 0.2, 7.6]} receiveShadow castShadow>
        <boxGeometry args={[1.9, 0.4, 3.0]} />
        <meshStandardMaterial map={curbStone} roughness={0.9} />
      </mesh>
      <RoseBush position={[2.85, 0.4, 6.7]} />

      <InteractiveObject item={ITEMS.rose} position={[3.15, 0.95, 8.15]} proximityDistance={4}>
        <group rotation={[-0.18, -0.6, 0]}>
          <mesh castShadow>
            <boxGeometry args={[1.25, 1.05, 0.16]} />
            <meshStandardMaterial color="#2a2420" roughness={0.95} />
          </mesh>
          <mesh position={[0, 0, 0.085]}>
            <planeGeometry args={[1.18, 0.98]} />
            <meshStandardMaterial
              map={plaqueRosa}
              roughness={0.8}
              emissive="#ffffff"
              emissiveMap={plaqueRosa}
              emissiveIntensity={0.08}
            />
          </mesh>
        </group>
        <pointLight position={[-0.5, -0.3, 0.7]} color="#ffb870" intensity={2.6} distance={2.6} decay={1.6} />
      </InteractiveObject>
      <pointLight position={[2.4, 1.9, 6.4]} color="#ff9fb8" intensity={1.6} distance={2.5} decay={1.6} />

      {/* Muro direito baixo entre o moinho e a casa */}
      <mesh position={[3.7, 1.0, -2.2]} receiveShadow castShadow>
        <boxGeometry args={[1.0, 2.0, 6]} />
        <meshStandardMaterial map={rightWall} roughness={0.95} />
      </mesh>

      {/* Fachada da Estação Primeira de Mangueira */}
      <group position={[4.3, 0, -6.4]} rotation={[0, -0.85, 0]}>
        <mesh position={[0, 1.9, -0.6]} castShadow receiveShadow>
          <boxGeometry args={[4.0, 3.8, 1.2]} />
          <meshStandardMaterial map={rightWall} roughness={0.95} />
        </mesh>
        <InteractiveObject item={ITEMS.station} position={[0, 1.65, 0.02]} proximityDistance={6}>
          <mesh>
            <planeGeometry args={[3.5, 2.46]} />
            <meshStandardMaterial map={station} roughness={0.92} />
          </mesh>
        </InteractiveObject>
        <mesh position={[0, 3.5, 0.3]}>
          <sphereGeometry args={[0.07, 8, 8]} />
          <meshBasicMaterial color={[4, 2.6, 1.3]} toneMapped={false} />
        </mesh>
        <pointLight position={[0, 3.3, 0.9]} color="#ffb366" intensity={4} distance={6} decay={1.6} />
      </group>

      {/* Casas ao fim da rua, ladeando a escadaria */}
      <NearHouse position={[-3.6, 0, -11.5]} size={[3.6, 6.2, 3]} color="#c9708c" windows={[[0.4, 2.2, true], [0.4, 4.4, false]]} rotationY={0.25} />
      <NearHouse position={[-4.4, 2.2, -16]} size={[3.8, 5.0, 3]} color="#6fa184" windows={[[0.2, 2.0, true], [1.0, 3.8, true]]} />
      <NearHouse position={[3.6, 0, -11.8]} size={[3.2, 5.0, 3]} color="#e6d6be" windows={[[-0.5, 2.4, true], [0.6, 2.4, false]]} rotationY={-0.3} />
      <NearHouse position={[4.0, 2.4, -16.6]} size={[3.6, 5.4, 3]} color="#d98aa5" windows={[[-0.4, 2.0, false], [0.6, 3.8, true]]} />
      <NearHouse position={[0.2, 2.4, -20.5]} size={[5.0, 6.0, 3]} color="#9bc4a8" windows={[[-1.2, 2.2, true], [0.2, 2.2, true], [1.4, 4.2, false]]} />

      <Stairs />

      {/* Portal no alto da escadaria → Exposição biográfica */}
      <InteractiveObject item={ITEMS.stairs} position={[0, STAIRS.height + 0.05, STAIRS.endZ - 1.2]} proximityDistance={5}>
        <PortalMarker />
      </InteractiveObject>

      {quality !== 'low' && <Foliage volumes={FOLIAGE} seed={12} />}
      <GroundPetals count={quality === 'low' ? 120 : 300} />
      {!reducedEffects && <FallingPetals count={quality === 'high' ? 90 : 50} />}
      <LightTrail />
    </group>
  );
}
