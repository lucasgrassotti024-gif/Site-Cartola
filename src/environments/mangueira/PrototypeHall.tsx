import { InteractiveObject } from '../../components/interactive/InteractiveObject';
import { InteractiveItem } from '../../core/types';
import { useMuseumStore } from '../../core/store';

const SAMPLE_PHOTO: InteractiveItem = {
  id: 'proto-photo-1',
  kind: 'photo',
  title: 'Angenor de Oliveira — Cartola',
  subtitle: 'Acervo Histórico (Espaço Reservado)',
  date: '1908 – 1980',
  description:
    'Espaço reservado para fotografia histórica original de Cartola. Na Fase 2 e 3, este quadro receberá o registro documental autêntico com créditos de acervo.',
  source: 'Acervo Histórico / A definir na curadoria',
  environment: 'mangueira',
};

const SAMPLE_MURAL: InteractiveItem = {
  id: 'proto-mural-1',
  kind: 'mural',
  title: 'Estação Primeira de Mangueira',
  subtitle: 'Fundada em 28 de abril de 1928',
  date: '1928',
  description:
    'Cartola foi um dos fundadores da Estação Primeira de Mangueira e escolheu suas cores — o verde e o rosa — que se tornariam símbolo eterno do samba carioca.',
  source: 'História oficial da G.R.E.S. Estação Primeira de Mangueira',
  environment: 'mangueira',
};

export function PrototypeHall() {
  const reducedEffects = useMuseumStore((s) => s.reducedEffects);

  return (
    <group>
      {/* Iluminação base quente e cinematográfica */}
      <ambientLight intensity={0.35} color="#ffd8b0" />
      <directionalLight
        position={[6, 12, 8]}
        intensity={0.9}
        color="#ffdfb3"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      {/* Chão de paralelepípedo estilizado */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 40]} />
        <meshStandardMaterial color="#1f1814" roughness={0.9} metalness={0.05} />
      </mesh>

      {/* Muros laterais do corredor de entrada */}
      <mesh position={[-12, 2.5, -5]} receiveShadow castShadow>
        <boxGeometry args={[1, 5, 38]} />
        <meshStandardMaterial color="#2c1f19" roughness={0.95} />
      </mesh>
      <mesh position={[12, 2.5, -5]} receiveShadow castShadow>
        <boxGeometry args={[1, 5, 38]} />
        <meshStandardMaterial color="#2c1f19" roughness={0.95} />
      </mesh>

      {/* Postes de luz quentes */}
      {[-4, 4].map((x) => (
        <group key={x} position={[x * 2.2, 0, 0]}>
          <mesh position={[0, 1.8, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.08, 3.6, 8]} />
            <meshStandardMaterial color="#1a1614" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position={[0, 3.65, 0]}>
            <sphereGeometry args={[0.16, 12, 12]} />
            <meshStandardMaterial
              color="#ffe4a3"
              emissive="#ffaa33"
              emissiveIntensity={reducedEffects ? 0.6 : 1.5}
            />
          </mesh>
          {!reducedEffects && (
            <pointLight position={[0, 3.5, 0]} color="#ffb85c" intensity={3.5} distance={12} />
          )}
        </group>
      ))}

      {/* Objeto Interativo 1: Quadro / Fotografia Histórica */}
      <InteractiveObject item={SAMPLE_PHOTO} position={[-11.35, 1.8, 2]}>
        <mesh castShadow>
          <boxGeometry args={[0.12, 1.6, 1.2]} />
          <meshStandardMaterial color="#3b2618" roughness={0.7} />
        </mesh>
        <mesh position={[0.07, 0, 0]}>
          <planeGeometry args={[1.0, 1.4]} />
          <meshStandardMaterial color="#c9bba6" roughness={0.85} />
        </mesh>
      </InteractiveObject>

      {/* Objeto Interativo 2: Estandarte Verde e Rosa */}
      <InteractiveObject item={SAMPLE_MURAL} position={[11.35, 1.9, -2]}>
        <mesh castShadow>
          <boxGeometry args={[0.1, 1.8, 1.1]} />
          <meshStandardMaterial color="#1e5631" roughness={0.8} />
        </mesh>
        <mesh position={[-0.06, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.9, 1.5]} />
          <meshStandardMaterial color="#d84b7a" roughness={0.85} />
        </mesh>
      </InteractiveObject>
    </group>
  );
}
