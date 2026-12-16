import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { duskSkyTexture, facadeTextures, seededRandom } from '../../core/assets/canvasTextures';

/** Altura do morro da Mangueira ao fundo (fora da área caminhável). */
export function hillHeight(x: number, z: number) {
  const t = THREE.MathUtils.clamp((-z - 18) / 62, 0, 1);
  const ridge = Math.pow(t, 1.25) * 24;
  const wobble = Math.sin(x * 0.12) * 2.2 * t + Math.cos(x * 0.05 + 1.3) * 3 * t;
  const sideFall = Math.max(0, Math.abs(x) - 30) * 0.25;
  return ridge + wobble - sideFall;
}

const HOUSE_COLORS = ['#e7a3b8', '#d9789a', '#8fbf9a', '#5f9a74', '#e9d6b2', '#f0e6da', '#c98a5a', '#9fb7d6', '#e4c06a'];

function HillHouses({ variant, count, seed }: { variant: number; count: number; seed: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const { map, emissiveMap } = facadeTextures(variant);
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);

  useFrame(() => {
    const mesh = ref.current;
    if (!mesh || mesh.userData.ready) return;
    const rnd = seededRandom(seed);
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    let placed = 0;
    let guard = 0;
    while (placed < count && guard++ < count * 10) {
      const x = -42 + rnd() * 84;
      const z = -20 - rnd() * 52;
      // deixa o vale central (escadaria) mais livre perto
      if (z > -26 && Math.abs(x) < 4) continue;
      const w = 2.2 + rnd() * 2.6;
      const h = 2.2 + rnd() * 2.4 * (rnd() > 0.7 ? 1.7 : 1);
      const d = 2.2 + rnd() * 2;
      const y = hillHeight(x, z) + h / 2 - 0.3;
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, (rnd() - 0.5) * 0.5, 0);
      dummy.scale.set(w, h, d);
      dummy.updateMatrix();
      mesh.setMatrixAt(placed, dummy.matrix);
      color.set(HOUSE_COLORS[Math.floor(rnd() * HOUSE_COLORS.length)]);
      mesh.setColorAt(placed, color);
      placed++;
    }
    mesh.count = placed;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.userData.ready = true;
  });

  return (
    <instancedMesh ref={ref} args={[geo, undefined, count]} castShadow receiveShadow>
      <meshStandardMaterial
        map={map}
        emissiveMap={emissiveMap}
        emissive="#ffffff"
        emissiveIntensity={1.6}
        roughness={0.9}
      />
    </instancedMesh>
  );
}

function HillMesh() {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(160, 110, 80, 60);
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0, -62);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const colors: number[] = [];
    const c = new THREE.Color();
    const rnd = seededRandom(4);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = hillHeight(x, z) + (rnd() - 0.5) * 0.6;
      pos.setY(i, z > -18 ? -0.5 : y - 0.5);
      c.setHSL(0.3 + rnd() * 0.05, 0.35, 0.07 + rnd() * 0.05);
      colors.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial vertexColors roughness={1} />
    </mesh>
  );
}

/** Copas de árvores escuras espalhadas pelo morro. */
function HillTrees() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.IcosahedronGeometry(1, 0), []);
  useFrame(() => {
    const mesh = ref.current;
    if (!mesh || mesh.userData.ready) return;
    const rnd = seededRandom(61);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < mesh.count; i++) {
      const x = -50 + rnd() * 100;
      const z = -22 - rnd() * 60;
      const s = 1.2 + rnd() * 2.2;
      dummy.position.set(x, hillHeight(x, z) + s * 0.6, z);
      dummy.scale.set(s * 1.2, s, s * 1.2);
      dummy.rotation.set(rnd(), rnd(), rnd());
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.userData.ready = true;
  });
  return (
    <instancedMesh ref={ref} args={[geo, undefined, 140]}>
      <meshStandardMaterial color="#14261a" roughness={1} flatShading />
    </instancedMesh>
  );
}

/** Luzes pontuais do morro (postes e janelas distantes). */
function HillLights() {
  const geo = useMemo(() => {
    const rnd = seededRandom(71);
    const arr: number[] = [];
    for (let i = 0; i < 260; i++) {
      const x = -45 + rnd() * 90;
      const z = -20 - rnd() * 55;
      arr.push(x, hillHeight(x, z) + 0.6 + rnd() * 3, z);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    return g;
  }, []);
  return (
    <points geometry={geo}>
      <pointsMaterial color={[3, 1.8, 0.8]} size={0.35} sizeAttenuation toneMapped={false} />
    </points>
  );
}

/** Silhueta artística do Cristo Redentor sobre o Corcovado, iluminado ao entardecer. */
function Corcovado() {
  const mat = <meshStandardMaterial color="#e9e4dc" emissive="#ffe8c8" emissiveIntensity={0.9} />;
  return (
    <group position={[26, 0, -135]}>
      <mesh position={[0, 20, 0]}>
        <coneGeometry args={[26, 52, 10]} />
        <meshStandardMaterial color="#1a2a22" roughness={1} flatShading />
      </mesh>
      <group position={[0, 46.5, 0]} scale={1.4}>
        <mesh position={[0, 0.8, 0]}>
          <cylinderGeometry args={[0.32, 0.55, 2.4, 8]} />
          {mat}
        </mesh>
        <mesh position={[0, 1.75, 0]}>
          <boxGeometry args={[3.4, 0.28, 0.3]} />
          {mat}
        </mesh>
        <mesh position={[0, 2.15, 0]}>
          <sphereGeometry args={[0.24, 10, 10]} />
          {mat}
        </mesh>
        <mesh position={[0, -0.6, 0]}>
          <boxGeometry args={[0.8, 0.6, 0.8]} />
          {mat}
        </mesh>
      </group>
    </group>
  );
}

export function Backdrop() {
  const sky = duskSkyTexture();
  return (
    <group>
      <mesh rotation={[0, -Math.PI / 2, 0]}>
        <sphereGeometry args={[220, 48, 24]} />
        <meshBasicMaterial map={sky} side={THREE.BackSide} fog={false} toneMapped={false} />
      </mesh>
      <HillMesh />
      <HillTrees />
      <HillHouses variant={1} count={110} seed={101} />
      <HillHouses variant={2} count={110} seed={202} />
      <HillLights />
      <Corcovado />
    </group>
  );
}
