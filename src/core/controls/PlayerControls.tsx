import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PointerLockControls } from '@react-three/drei';
import * as THREE from 'three';
import { useMuseumStore } from '../store';
import {
  ENVIRONMENT_PHYSICS,
  getGroundHeight,
  resolveCollision,
} from '../collision/collisionSystem';

const MOVE_SPEED = 4.6;
const DAMPING = 9;
const EYE_HEIGHT = 1.65;

const GUIDED_WAYPOINTS = [
  { pos: new THREE.Vector3(0.2, EYE_HEIGHT, 9.6), lookAt: new THREE.Vector3(0, 1.8, -4) },
  { pos: new THREE.Vector3(-0.6, EYE_HEIGHT, 6.2), lookAt: new THREE.Vector3(-3.1, 2.2, 5.5) },
  { pos: new THREE.Vector3(0.4, EYE_HEIGHT, 5.8), lookAt: new THREE.Vector3(3.2, 1.8, 6.2) },
  { pos: new THREE.Vector3(0.0, EYE_HEIGHT, -4.0), lookAt: new THREE.Vector3(0, 2.5, -14) },
];

export function PlayerControls() {
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);

  const hasStarted = useMuseumStore((s) => s.hasStarted);
  const isPaused = useMuseumStore((s) => s.isPaused);
  const selectedItem = useMuseumStore((s) => s.selectedItem);
  const navigationMode = useMuseumStore((s) => s.navigationMode);
  const guidedStepIndex = useMuseumStore((s) => s.guidedStepIndex);
  const currentEnvironment = useMuseumStore((s) => s.currentEnvironment);
  const setPointerLocked = useMuseumStore((s) => s.setPointerLocked);

  const keys = useRef<Record<string, boolean>>({});
  const velocity = useRef(new THREE.Vector3());

  // Posiciona o visitante na entrada ao trocar de ambiente
  useEffect(() => {
    const { spawn } = ENVIRONMENT_PHYSICS[currentEnvironment];
    const groundY = getGroundHeight(currentEnvironment, spawn.x, spawn.z);
    camera.position.set(spawn.x, groundY + EYE_HEIGHT, spawn.z);
    camera.lookAt(spawn.x, groundY + EYE_HEIGHT - 0.05, spawn.z - 10);
    velocity.current.set(0, 0, 0);
  }, [currentEnvironment, camera]);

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
    if (!hasStarted || isPaused || selectedItem) return;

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
    const resolved = resolveCollision(currentEnvironment, nextX, nextZ);

    const targetY = getGroundHeight(currentEnvironment, resolved.x, resolved.z) + EYE_HEIGHT;
    camera.position.x = resolved.x;
    camera.position.z = resolved.z;
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, dt * 10);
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
