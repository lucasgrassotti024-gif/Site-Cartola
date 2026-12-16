import { InteractiveObject } from '../../components/interactive/InteractiveObject';
import { InteractiveItem } from '../../core/types';
import { useMuseumStore } from '../../core/store';

interface BioExhibit {
  item: InteractiveItem;
  position: [number, number, number];
  rotationY: number;
}

const BIO_EXHIBITS: BioExhibit[] = [
  {
    position: [-8.4, 2.0, 4],
    rotationY: Math.PI / 2,
    item: {
      id: 'bio-1908',
      kind: 'photo',
      title: 'Nascimento no Catete',
      subtitle: 'Angenor de Oliveira',
      date: '11 de outubro de 1908',
      description:
        'Filho de Sebastião Joaquim de Oliveira e Aída Gomes de Oliveira, Angenor nasceu no bairro do Catete, no Rio de Janeiro. Ainda menino, mudou-se com a família para o Morro da Mangueira.',
      source: 'Acervo Biográfico / Espaço reservado para registro documental',
      environment: 'biography',
    },
  },
  {
    position: [-8.4, 2.0, -2],
    rotationY: Math.PI / 2,
    item: {
      id: 'bio-1928',
      kind: 'photo',
      title: 'A Fundação da Estação Primeira',
      subtitle: 'O apelido "Cartola" e o verde e rosa',
      date: '28 de abril de 1928',
      description:
        'Trabalhando como pedreiro, usava um chapéu-coco para se proteger do cimento, o que lhe rendeu o apelido de Cartola. Em 1928, ao lado de amigos do morro, fundou a Estação Primeira de Mangueira.',
      source: 'Acervo Histórico da Mangueira / Espaço reservado para fotografia',
      environment: 'biography',
    },
  },
  {
    position: [8.4, 2.0, -2],
    rotationY: -Math.PI / 2,
    item: {
      id: 'bio-1964',
      kind: 'photo',
      title: 'Zicartola',
      subtitle: 'O templo do samba no Centro do Rio',
      date: '1963 – 1965',
      description:
        'Ao lado de Dona Zica, Cartola abriu o restaurante Zicartola na Rua da Carioca. O espaço tornou-se ponto de encontro histórico entre sambistas do morro, poetas e nomes da Bossa Nova.',
      source: 'Museu da Imagem e do Som (MIS) / Espaço reservado para fotografia',
      environment: 'biography',
    },
  },
  {
    position: [8.4, 2.0, 4],
    rotationY: -Math.PI / 2,
    item: {
      id: 'bio-1974',
      kind: 'photo',
      title: 'O Primeiro Disco Solo',
      subtitle: 'Consagração aos 65 anos',
      date: '1974',
      description:
        'Gravado pela Discos Marcus Pereira, o primeiro álbum solo de Cartola reuniu clássicos como "O Mundo é um Moinho" e "Acontece", consolidando sua obra na história da música brasileira.',
      source: 'Discos Marcus Pereira / Espaço reservado para registro original',
      environment: 'biography',
    },
  },
];

export function BiographyHall() {
  const setCurrentEnvironment = useMuseumStore((s) => s.setCurrentEnvironment);

  return (
    <group>
      {/* Iluminação de galeria quente e intimista */}
      <ambientLight intensity={0.32} color="#ffe0bd" />
      <pointLight position={[0, 4.2, 2]} intensity={2.6} color="#ffcf8c" distance={16} />
      <pointLight position={[0, 4.2, -6]} intensity={2.6} color="#ffcf8c" distance={16} />

      {/* Piso de madeira envelhecida */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 26]} />
        <meshStandardMaterial color="#24160e" roughness={0.78} metalness={0.08} />
      </mesh>

      {/* Paredes da exposição */}
      <mesh position={[-8.8, 2.6, 0]} receiveShadow>
        <boxGeometry args={[0.6, 5.2, 24]} />
        <meshStandardMaterial color="#1c130f" roughness={0.9} />
      </mesh>
      <mesh position={[8.8, 2.6, 0]} receiveShadow>
        <boxGeometry args={[0.6, 5.2, 24]} />
        <meshStandardMaterial color="#1c130f" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.6, -11.5]} receiveShadow>
        <boxGeometry args={[18, 5.2, 0.6]} />
        <meshStandardMaterial color="#18100c" roughness={0.9} />
      </mesh>

      {/* Quadros cronológicos */}
      {BIO_EXHIBITS.map((exhibit) => (
        <InteractiveObject
          key={exhibit.item.id}
          item={exhibit.item}
          position={exhibit.position}
          proximityDistance={4.8}
        >
          <group rotation={[0, exhibit.rotationY, 0]}>
            {/* Moldura */}
            <mesh castShadow>
              <boxGeometry args={[1.6, 2.1, 0.12]} />
              <meshStandardMaterial color="#3b2618" roughness={0.65} />
            </mesh>
            {/* Passe-partout / Espaço da fotografia */}
            <mesh position={[0, 0, 0.07]}>
              <planeGeometry args={[1.35, 1.85]} />
              <meshStandardMaterial color="#d8cbb8" roughness={0.85} />
            </mesh>
          </group>
        </InteractiveObject>
      ))}

      {/* Portal para O Universo das Canções */}
      <group
        position={[0, 1.8, -11.1]}
        onClick={(e) => {
          e.stopPropagation();
          setCurrentEnvironment('songs');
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

      {/* Portal de retorno à Mangueira */}
      <group
        position={[0, 1.8, 10.5]}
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
          <boxGeometry args={[3.2, 3.6, 0.3]} />
          <meshStandardMaterial color="#1e5631" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0, -0.18]}>
          <planeGeometry args={[2.6, 3.0]} />
          <meshStandardMaterial color="#0d0907" emissive="#d4af37" emissiveIntensity={0.25} />
        </mesh>
      </group>
    </group>
  );
}
