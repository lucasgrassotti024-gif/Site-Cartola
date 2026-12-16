import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PointerLockControls } from '@react-three/drei';
import * as THREE from 'three';
import { useMuseumStore } from '../store';
import { resolveCollision } from '../collision/collisionSystem';

const MOVE_SPEED = 5.2;
const DAMPING = 10;
const EYE_HEIGHT = 1.65;

// Pontos da visita guiada (Fase 1 - protótipo; expandido nas próximas fases)
const GUIDED_WAYPOINTS = [
  { pos: new THREE.Vector3(0, EYE_HEIGHT, 9), lookAt: new THREE.Vector3(0, 1.5, 0) },
  { pos: new THREE.Vector3(-4, EYE_HEIGHT, 2), lookAt: new THREE.Vector3(-6, 1.8, 0) },
  { pos: new THREE.Vector3(4, EYE_HEIGHT, -2), lookAt: new THREE.Vector3(6, 1.6, -4) },
  { pos: new THREE.Vector3(0, EYE_HEIGHT, -10), lookAt: new THREE.Vector3(0, 1.8, -16) },
];

export function PlayerControls() {
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);

  const hasStarted = useMuseumStore((s) => s.hasStarted);
  const isPaused = useMuseumStore((s) => s.isPaused);
  const selectedItem = useMuseumStore((s) => s.selectedItem);
  const navigationMode = useMuseumStore((s) => s.navigationMode);
  const guidedStepIndex = useMuseumStore((s) => s.guidedStepIndex);
  const setPointerLocked = useMuseumStore((s) => s.setPointerLocked);

  const keys = useRef<Record<string, boolean>>({});
  const velocity = useRef(new THREE.Vector3());
  const targetFov = useRef(60);

  // Teclado WASD / Setas
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Scroll para caminhar para frente e para trás
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (!hasStarted || isPaused || selectedItem || navigationMode !== 'free') return;
      const forward = new THREE.Vector3();
      camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();

      // Scroll para cima (deltaY < 0) move para frente; para baixo move para trás
      const step = -Math.sign(e.deltaY) * 1.1;
      velocity.current.addScaledVector(forward, step * 4.5);
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => window.removeEventListener('wheel', onWheel);
  }, [hasStarted, isPaused, selectedItem, navigationMode, camera]);

  // Libera o ponteiro ao pausar ou abrir um item
  useEffect(() => {
    if ((isPaused || selectedItem) && document.pointerLockElement) {
      document.exitPointerLock();
    }
  }, [isPaused, selectedItem]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    // Suavização de FOV
    if (camera instanceof THREE.PerspectiveCamera) {
      if (Math.abs(camera.fov - targetFov.current) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov.current, dt * 8);
        camera.updateProjectionMatrix();
      }
    }

    if (!hasStarted || isPaused || selectedItem) return;

    // Modo Guiado: interpolação suave até o waypoint atual
    if (navigationMode === 'guided') {
      const wp = GUIDED_WAYPOINTS[guidedStepIndex % GUIDED_WAYPOINTS.length];
      camera.position.lerp(wp.pos, dt * 2.2);
      const currentLook = new THREE.Vector3();
      camera.getWorldDirection(currentLook);
      const targetDir = wp.lookAt.clone().sub(camera.position).normalize();
      currentLook.lerp(targetDir, dt * 2.5);
      camera.lookAt(camera.position.clone().add(currentLook));
      return;
    }

    // Modo Livre (WASD)
    const forward = new THREE.Vector3();
    camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();

    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

    const moveDir = new THREE.Vector3();
    if (keys.current['KeyW'] || keys.current['ArrowUp']) moveDir.add(forward);
    if (keys.current['KeyS'] || keys.current['ArrowDown']) moveDir.sub(forward);
    if (keys.current['KeyD'] || keys.current['ArrowRight']) moveDir.add(right);
    if (keys.current['KeyA'] || keys.current['ArrowLeft']) moveDir.sub(right);

    if (moveDir.lengthSq() > 0) {
      moveDir.normalize();
      velocity.current.x = THREE.MathUtils.lerp(velocity.current.x, moveDir.x * MOVE_SPEED, dt * DAMPING);
      velocity.current.z = THREE.MathUtils.lerp(velocity.current.z, moveDir.z * MOVE_SPEED, dt * DAMPING);
    } else {
      velocity.current.x = THREE.MathUtils.lerp(velocity.current.x, 0, dt * DAMPING);
      velocity.current.z = THREE.MathUtils.lerp(velocity.current.z, 0, dt * DAMPING);
    }

    const nextX = camera.position.x + velocity.current.x * dt;
    const nextZ = camera.position.z + velocity.current.z * dt;
    const resolved = resolveCollision(nextX, nextZ);

    camera.position.x = resolved.x;
    camera.position.z = resolved.z;
    camera.position.y = EYE_HEIGHT;
  });

  if (navigationMode === 'guided') {
    return null;
  }

  return (
    <PointerLockControls
      ref={controlsRef}
      onLock={() => setPointerLocked(true)}
      onUnlock={() => setPointerLocked(false)}
    />
  );
}
