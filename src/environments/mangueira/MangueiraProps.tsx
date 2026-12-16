import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  bougainvilleaTexture,
  flagTexture,
  leafTexture,
  seededRandom,
  thatchTexture,
  plasterTexture,
  woodTexture,
} from '../../core/assets/canvasTextures';

// ---------------------------------------------------------------------------
// Lampião de parede (luz quente principal da cena)
// ---------------------------------------------------------------------------
export function WallLantern({
  position,
  facing = 1,
  intensity = 9,
}: {
  position: [number, number, number];
  facing?: 1 | -1;
  intensity?: number;
}) {
  const iron = <meshStandardMaterial color="#141110" metalness={0.7} roughness={0.45} />;
  return (
    <group position={position} scale={[facing, 1, 1]}>
      {/* braço de ferro */}
      <mesh position={[0.22, 0.32, 0]}>
        <boxGeometry args={[0.46, 0.035, 0.035]} />
        {iron}
      </mesh>
      <mesh position={[0.18, 0.18, 0]} rotation={[0, 0, Math.PI / 4]}>
        <torusGeometry args={[0.16, 0.014, 6, 16, Math.PI]} />
        {iron}
      </mesh>
      <group position={[0.45, 0, 0]}>
        {/* tampa */}
        <mesh position={[0, 0.26, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[0.2, 0.16, 4]} />
          {iron}
        </mesh>
        {/* vidro iluminado */}
        <mesh>
          <cylinderGeometry args={[0.13, 0.1, 0.36, 4, 1, true]} />
          <meshStandardMaterial
            color="#ffd590"
            emissive="#ffb54d"
            emissiveIntensity={2.2}
            transparent
            opacity={0.85}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.05, 12, 12]} />
          <meshBasicMaterial color={[6, 4, 2]} toneMapped={false} />
        </mesh>
        <mesh position={[0, -0.21, 0]} rotation={[0, Math.PI / 4, 0]}>
          <cylinderGeometry args={[0.1, 0.06, 0.06, 4]} />
          {iron}
        </mesh>
        <pointLight color="#ffaa55" intensity={intensity} distance={11} decay={1.6} />
      </group>
    </group>
  );
}

// ---------------------------------------------------------------------------
// Banco de madeira com a bandeira da Mangueira e o chapéu panamá
// ---------------------------------------------------------------------------
function makeDrapeGeometry() {
  // Tecido apoiado sobre o assento e caindo pela frente do banco.
  const geo = new THREE.PlaneGeometry(1.0, 1.25, 12, 28);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const rnd = seededRandom(3);
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i); // largura -> eixo z do banco
    const s = pos.getY(i) + 0.625; // 0..1.25 ao longo do tecido
    let x: number;
    let y: number;
    const seat = 0.55;
    if (s < seat) {
      x = s;
      y = 0.02 + Math.sin(s * 9 + u * 4) * 0.012;
    } else {
      const d = s - seat;
      const bend = Math.min(d / 0.08, 1);
      x = seat + 0.04 * bend + Math.sin(u * 10) * 0.025 * bend;
      y = -d;
    }
    pos.setXYZ(i, x - 0.02, y, u + (rnd() - 0.5) * 0.004);
  }
  geo.computeVertexNormals();
  return geo;
}

export function BenchWithFlag() {
  const wood = woodTexture('bench', '#5b3a22');
  const flag = flagTexture();
  const drape = useMemo(makeDrapeGeometry, []);
  const hatProfile = useMemo(
    () =>
      [
        [0.0, 0.118],
        [0.06, 0.12],
        [0.085, 0.105],
        [0.094, 0.06],
        [0.098, 0.022],
        [0.12, 0.016],
        [0.2, 0.004],
        [0.205, -0.004],
        [0.12, 0.004],
        [0.0, 0.004],
      ].map(([r, y]) => new THREE.Vector2(r, y)),
    []
  );
  const woodMat = <meshStandardMaterial map={wood} color="#8a6446" roughness={0.85} />;

  return (
    <group>
      {/* ripas do assento (banco paralelo ao muro, eixo z) */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0.1 + i * 0.17, 0.47, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.15, 0.045, 2.3]} />
          {woodMat}
        </mesh>
      ))}
      {/* encosto */}
      {[0, 1].map((i) => (
        <mesh key={i} position={[0.0, 0.68 + i * 0.2, 0]} rotation={[0, 0, -0.12]} castShadow>
          <boxGeometry args={[0.04, 0.15, 2.3]} />
          {woodMat}
        </mesh>
      ))}
      {/* pés */}
      {[-1.0, 1.0].map((z) =>
        [0.08, 0.48].map((x) => (
          <mesh key={`${z}-${x}`} position={[x, 0.23, z]} castShadow>
            <boxGeometry args={[0.06, 0.46, 0.06]} />
            <meshStandardMaterial color="#2a1c12" roughness={0.8} />
          </mesh>
        ))
      )}
      {[-1.0, 1.0].map((z) => (
        <mesh key={z} position={[0.0, 0.62, z]} castShadow>
          <boxGeometry args={[0.06, 0.5, 0.06]} />
          <meshStandardMaterial color="#2a1c12" roughness={0.8} />
        </mesh>
      ))}

      {/* bandeira da Mangueira estendida */}
      <mesh geometry={drape} position={[0.04, 0.495, 0.55]} castShadow receiveShadow>
        <meshStandardMaterial map={flag} side={THREE.DoubleSide} roughness={0.95} />
      </mesh>

      {/* chapéu panamá */}
      <group position={[0.34, 0.5, -0.45]} rotation={[0.04, 0.6, -0.05]}>
        <mesh castShadow>
          <latheGeometry args={[hatProfile, 40]} />
          <meshStandardMaterial color="#d8c39a" roughness={0.92} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.035, 0]}>
          <cylinderGeometry args={[0.0975, 0.0985, 0.028, 40, 1, true]} />
          <meshStandardMaterial color="#141010" roughness={0.6} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}

// ---------------------------------------------------------------------------
// Rosa (pétalas curvas em espiral) e roseira
// ---------------------------------------------------------------------------
function makePetalGeometry(w: number, h: number, cup: number, curl: number) {
  const geo = new THREE.PlaneGeometry(w, h, 8, 8);
  geo.translate(0, h / 2, 0);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = y / h;
    const z = -cup * (x / w) ** 2 * 4 * (0.4 + t) + curl * t ** 3;
    pos.setXYZ(i, x * (0.55 + 0.6 * Math.sin(t * Math.PI * 0.85)), y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

export function Rose({
  position,
  scale = 1,
  color = '#c8285e',
}: {
  position: [number, number, number];
  scale?: number;
  color?: string;
}) {
  const petals = useMemo(() => {
    const list: Array<{ geo: THREE.BufferGeometry; rotY: number; tilt: number; r: number }> = [];
    const layers = [
      { n: 3, w: 0.05, h: 0.06, cup: 0.02, curl: -0.004, tilt: 0.12, r: 0.004 },
      { n: 4, w: 0.07, h: 0.075, cup: 0.025, curl: 0.0, tilt: 0.3, r: 0.01 },
      { n: 5, w: 0.09, h: 0.085, cup: 0.03, curl: 0.012, tilt: 0.55, r: 0.016 },
      { n: 6, w: 0.11, h: 0.09, cup: 0.03, curl: 0.025, tilt: 0.85, r: 0.022 },
    ];
    let k = 0;
    for (const L of layers) {
      for (let i = 0; i < L.n; i++) {
        list.push({
          geo: makePetalGeometry(L.w, L.h, L.cup, L.curl),
          rotY: (i / L.n) * Math.PI * 2 + k * 0.7,
          tilt: L.tilt,
          r: L.r,
        });
      }
      k++;
    }
    return list;
  }, []);

  return (
    <group position={position} scale={scale}>
      {petals.map((p, i) => (
        <group key={i} rotation={[0, p.rotY, 0]}>
          <mesh position={[0, 0, p.r]} rotation={[p.tilt, 0, 0]} castShadow>
            <primitive object={p.geo} attach="geometry" />
            <meshStandardMaterial color={color} roughness={0.55} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
      {/* sépalas */}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} rotation={[0, (i / 5) * Math.PI * 2, 0]}>
          <coneGeometry args={[0.012, 0.06, 4]} />
          <meshStandardMaterial color="#2d5a2a" roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

export function RoseBush({ position }: { position: [number, number, number] }) {
  const leaf = leafTexture();
  const group = useRef<THREE.Group>(null);
  const stems = useMemo(() => {
    const rnd = seededRandom(8);
    return [
      { top: new THREE.Vector3(-0.15, 1.25, 0.1), scale: 1.25 },
      { top: new THREE.Vector3(0.25, 0.95, -0.15), scale: 0.85 },
      { top: new THREE.Vector3(-0.35, 0.75, -0.25), scale: 0.7 },
    ].map((s) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(s.top.x * 0.3 + (rnd() - 0.5) * 0.1, s.top.y * 0.45, s.top.z * 0.3),
        s.top.clone().add(new THREE.Vector3(0, -0.06, 0)),
      ]);
      const leaves = Array.from({ length: 7 }, () => {
        const t = 0.25 + rnd() * 0.65;
        const p = curve.getPoint(t);
        return { p, ry: rnd() * Math.PI * 2, rx: 0.6 + rnd() * 0.6, s: 0.8 + rnd() * 0.5 };
      });
      return { ...s, geo: new THREE.TubeGeometry(curve, 12, 0.012, 5, false), leaves };
    });
  }, []);

  useFrame(({ clock }) => {
    if (group.current) group.current.rotation.z = Math.sin(clock.elapsedTime * 0.9) * 0.02;
  });

  return (
    <group position={position} ref={group}>
      {stems.map((s, i) => (
        <group key={i}>
          <mesh geometry={s.geo}>
            <meshStandardMaterial color="#2c4a24" roughness={0.8} />
          </mesh>
          <Rose position={[s.top.x, s.top.y, s.top.z]} scale={s.scale} />
          {s.leaves.map((l, j) => (
            <mesh key={j} position={l.p} rotation={[l.rx, l.ry, 0]} scale={l.s}>
              <planeGeometry args={[0.06, 0.11]} />
              <meshStandardMaterial map={leaf} alphaTest={0.4} side={THREE.DoubleSide} roughness={0.7} />
            </mesh>
          ))}
        </group>
      ))}
      {/* folhagem de base */}
      {Array.from({ length: 26 }).map((_, i) => {
        const a = i * 2.39;
        const r = 0.12 + (i % 5) * 0.06;
        return (
          <mesh
            key={`b${i}`}
            position={[Math.cos(a) * r, 0.12 + (i % 4) * 0.08, Math.sin(a) * r]}
            rotation={[0.9, a, 0]}
          >
            <planeGeometry args={[0.09, 0.15]} />
            <meshStandardMaterial map={leaf} alphaTest={0.4} side={THREE.DoubleSide} roughness={0.7} />
          </mesh>
        );
      })}
    </group>
  );
}

// ---------------------------------------------------------------------------
// Moinho de pedra caiada com pás de treliça girando
// ---------------------------------------------------------------------------
function Sail() {
  const wood = <meshStandardMaterial color="#8b7255" roughness={0.9} />;
  const bars = [];
  for (let i = 0; i <= 8; i++) {
    bars.push(
      <mesh key={`h${i}`} position={[0.18, 0.45 + i * 0.28, 0]}>
        <boxGeometry args={[0.52, 0.025, 0.025]} />
        {wood}
      </mesh>
    );
  }
  return (
    <group>
      {/* vara principal */}
      <mesh position={[0, 1.55, 0]}>
        <boxGeometry args={[0.07, 3.1, 0.07]} />
        {wood}
      </mesh>
      {/* longarinas da treliça */}
      {[0.06, 0.44].map((x) => (
        <mesh key={x} position={[x, 1.6, 0]}>
          <boxGeometry args={[0.03, 2.4, 0.03]} />
          {wood}
        </mesh>
      ))}
      {bars}
      {/* lona translúcida e gasta */}
      <mesh position={[0.25, 1.6, -0.02]}>
        <planeGeometry args={[0.38, 2.3]} />
        <meshStandardMaterial
          color="#b9a07c"
          transparent
          opacity={0.28}
          side={THREE.DoubleSide}
          roughness={1}
        />
      </mesh>
    </group>
  );
}

export function Windmill() {
  const sails = useRef<THREE.Group>(null);
  const wall = plasterTexture('windmill', '#bfb4a3', ['#d8cdb9', '#8f8576', '#a79b88'], [3, 2], 9);
  const thatch = thatchTexture();

  useFrame((_, dt) => {
    if (sails.current) sails.current.rotation.z += dt * 0.28;
  });

  return (
    <group>
      <mesh position={[0, 3.1, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.62, 1.95, 6.2, 32]} />
        <meshStandardMaterial map={wall} roughness={0.95} />
      </mesh>
      {/* telhado de palha */}
      <mesh position={[0, 6.85, 0]} castShadow>
        <coneGeometry args={[1.95, 1.5, 28]} />
        <meshStandardMaterial map={thatch} roughness={1} />
      </mesh>
      <mesh position={[0, 6.2, 0]}>
        <torusGeometry args={[1.75, 0.1, 6, 28]} />
        <meshStandardMaterial color="#2a221b" roughness={1} />
      </mesh>
      {/* eixo e pás — voltados para a rua (+z local) */}
      <group position={[0, 5.6, 1.85]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.12, 0.14, 0.5, 12]} />
          <meshStandardMaterial color="#2b231c" roughness={0.8} />
        </mesh>
        <group ref={sails} position={[0, 0, 0.28]}>
          {[0, 1, 2, 3].map((i) => (
            <group key={i} rotation={[0, 0, (i * Math.PI) / 2]}>
              <Sail />
            </group>
          ))}
        </group>
      </group>
      {/* porta e janela */}
      <mesh position={[0, 1.1, 1.93]} rotation={[-0.05, 0, 0]}>
        <planeGeometry args={[0.9, 2.0]} />
        <meshStandardMaterial color="#2b1d13" roughness={0.9} />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------------------------
// Buganvílias e folhagens (InstancedMesh, balançando com o vento)
// ---------------------------------------------------------------------------
export interface FoliageVolume {
  center: [number, number, number];
  size: [number, number, number];
  flowers: number;
  leaves: number;
}

export function Foliage({ volumes, seed = 1 }: { volumes: FoliageVolume[]; seed?: number }) {
  const flowerTex = bougainvilleaTexture();
  const leafTex = leafTexture();
  const flowersRef = useRef<THREE.InstancedMesh>(null);
  const leavesRef = useRef<THREE.InstancedMesh>(null);
  const groupRef = useRef<THREE.Group>(null);

  const { flowerMatrices, leafMatrices } = useMemo(() => {
    const rnd = seededRandom(seed);
    const dummy = new THREE.Object3D();
    const fm: THREE.Matrix4[] = [];
    const lm: THREE.Matrix4[] = [];
    const place = (v: FoliageVolume, count: number, target: THREE.Matrix4[], size: number) => {
      for (let i = 0; i < count; i++) {
        // distribuição elipsoidal
        let x: number, y: number, z: number;
        do {
          x = rnd() * 2 - 1;
          y = rnd() * 2 - 1;
          z = rnd() * 2 - 1;
        } while (x * x + y * y + z * z > 1);
        dummy.position.set(
          v.center[0] + x * v.size[0],
          v.center[1] + y * v.size[1],
          v.center[2] + z * v.size[2]
        );
        dummy.rotation.set(rnd() * Math.PI, rnd() * Math.PI, rnd() * Math.PI);
        dummy.scale.setScalar(size * (0.7 + rnd() * 0.6));
        dummy.updateMatrix();
        target.push(dummy.matrix.clone());
      }
    };
    for (const v of volumes) {
      place(v, v.flowers, fm, 1);
      place(v, v.leaves, lm, 1);
    }
    return { flowerMatrices: fm, leafMatrices: lm };
  }, [volumes, seed]);

  const flowerGeo = useMemo(() => new THREE.PlaneGeometry(0.17, 0.17), []);
  const leafGeo = useMemo(() => new THREE.PlaneGeometry(0.09, 0.17), []);

  useFrame(({ clock }) => {
    if (!flowersRef.current || !leavesRef.current) return;
    if (flowersRef.current.userData.ready !== true) {
      flowerMatrices.forEach((m, i) => flowersRef.current!.setMatrixAt(i, m));
      leafMatrices.forEach((m, i) => leavesRef.current!.setMatrixAt(i, m));
      flowersRef.current.instanceMatrix.needsUpdate = true;
      leavesRef.current.instanceMatrix.needsUpdate = true;
      flowersRef.current.userData.ready = true;
    }
    if (groupRef.current) {
      const t = clock.elapsedTime;
      groupRef.current.rotation.z = Math.sin(t * 0.7) * 0.004;
      groupRef.current.rotation.x = Math.sin(t * 0.5 + 1) * 0.003;
    }
  });

  return (
    <group ref={groupRef}>
      <instancedMesh ref={flowersRef} args={[flowerGeo, undefined, flowerMatrices.length]} castShadow>
        <meshStandardMaterial
          map={flowerTex}
          alphaTest={0.35}
          side={THREE.DoubleSide}
          roughness={0.6}
          emissive="#b0245e"
          emissiveIntensity={0.18}
        />
      </instancedMesh>
      <instancedMesh ref={leavesRef} args={[leafGeo, undefined, leafMatrices.length]} castShadow>
        <meshStandardMaterial map={leafTex} alphaTest={0.4} side={THREE.DoubleSide} roughness={0.75} />
      </instancedMesh>
    </group>
  );
}

// ---------------------------------------------------------------------------
// Pétalas caídas no chão e pétalas flutuando no ar
// ---------------------------------------------------------------------------
export function GroundPetals({ count = 260 }: { count?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.CircleGeometry(0.035, 6), []);
  useMemo(() => undefined, []);
  useFrame(() => {
    const mesh = ref.current;
    if (!mesh || mesh.userData.ready) return;
    const rnd = seededRandom(14);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const side = rnd() > 0.5 ? 1 : -1;
      const edge = Math.pow(rnd(), 0.6);
      dummy.position.set(side * (0.6 + edge * 2.0), 0.012 + rnd() * 0.004, 9 - rnd() * 18);
      dummy.rotation.set(-Math.PI / 2, 0, rnd() * Math.PI);
      dummy.scale.set(1 + rnd() * 0.8, 0.6 + rnd() * 0.5, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, new THREE.Color().setHSL(0.94 + rnd() * 0.04, 0.65, 0.45 + rnd() * 0.15));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.userData.ready = true;
  });
  return (
    <instancedMesh ref={ref} args={[geo, undefined, count]} receiveShadow>
      <meshStandardMaterial roughness={0.6} side={THREE.DoubleSide} />
    </instancedMesh>
  );
}

export function FallingPetals({ count = 70 }: { count?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.CircleGeometry(0.03, 6), []);
  const data = useMemo(() => {
    const rnd = seededRandom(19);
    return Array.from({ length: count }, () => ({
      x: -3 + rnd() * 5,
      y: rnd() * 6,
      z: 9 - rnd() * 16,
      speed: 0.18 + rnd() * 0.25,
      spin: rnd() * 3,
      phase: rnd() * 10,
    }));
  }, [count]);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }, dt) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = clock.elapsedTime;
    data.forEach((p, i) => {
      p.y -= p.speed * dt;
      if (p.y < 0.05) p.y = 5.5 + Math.random();
      dummy.position.set(p.x + Math.sin(t * 0.8 + p.phase) * 0.4, p.y, p.z + Math.cos(t * 0.5 + p.phase) * 0.2);
      dummy.rotation.set(t * p.spin, t * p.spin * 0.7, p.phase);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[geo, undefined, count]}>
      <meshStandardMaterial color="#e2477f" emissive="#7a1a3e" emissiveIntensity={0.4} side={THREE.DoubleSide} />
    </instancedMesh>
  );
}
