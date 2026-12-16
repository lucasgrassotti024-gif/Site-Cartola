import { BoundingBox2D, EnvironmentId } from '../types';

interface EnvironmentPhysics {
  bounds: BoundingBox2D;
  colliders: BoundingBox2D[];
  spawn: { x: number; z: number; yaw: number };
  groundHeight?: (x: number, z: number) => number;
}

// Escadaria da Mangueira (mesmos valores de STAIRS em MangueiraEntrance)
const STAIRS_START = -9.5;
const STAIRS_END = -15.5;
const STAIRS_HEIGHT = 2.4;

export const ENVIRONMENT_PHYSICS: Record<EnvironmentId, EnvironmentPhysics> = {
  mangueira: {
    bounds: { minX: -2.75, maxX: 2.7, minZ: -18.5, maxZ: 10.5 },
    colliders: [
      // banco
      { minX: -3.2, maxX: -2.35, minZ: 5.75, maxZ: 8.25 },
      // canteiro da roseira
      { minX: 2.3, maxX: 4.5, minZ: 6.0, maxZ: 9.2 },
      // placa do moinho
      { minX: 2.85, maxX: 4.2, minZ: 3.5, maxZ: 5.0 },
      // laterais da escadaria (casas)
      { minX: -6, maxX: -1.3, minZ: -30, maxZ: -9.6 },
      { minX: 1.3, maxX: 6, minZ: -30, maxZ: -9.6 },
    ],
    spawn: { x: 0.2, z: 9.6, yaw: 0 },
    groundHeight: (_x, z) => {
      if (z > STAIRS_START) return 0;
      if (z < STAIRS_END) return STAIRS_HEIGHT;
      return ((STAIRS_START - z) / (STAIRS_START - STAIRS_END)) * STAIRS_HEIGHT;
    },
  },
  biography: {
    bounds: { minX: -8.0, maxX: 8.0, minZ: -10.8, maxZ: 10.0 },
    colliders: [],
    spawn: { x: 0, z: 8.5, yaw: 0 },
  },
  songs: {
    bounds: { minX: -10, maxX: 10, minZ: -10.5, maxZ: 11 },
    colliders: [
      { minX: -5.8, maxX: -4.6, minZ: 0.4, maxZ: 1.6 },
      { minX: 4.0, maxX: 6.4, minZ: -3.2, maxZ: -0.8 },
      { minX: -0.6, maxX: 0.6, minZ: -6.0, maxZ: -5.0 },
    ],
    spawn: { x: 0, z: 8, yaw: 0 },
  },
  discography: {
    bounds: { minX: -8.5, maxX: 8.5, minZ: -8.0, maxZ: 10 },
    colliders: [
      { minX: -7.3, maxX: 7.3, minZ: -3.0, maxZ: -2.0 },
      { minX: -0.6, maxX: 0.6, minZ: 2.0, maxZ: 3.0 },
    ],
    spawn: { x: 0, z: 8, yaw: 0 },
  },
  legacy: {
    bounds: { minX: -9.5, maxX: 9.5, minZ: -6.0, maxZ: 11 },
    colliders: [],
    spawn: { x: 0, z: 7, yaw: 0 },
  },
};

export function getGroundHeight(env: EnvironmentId, x: number, z: number) {
  return ENVIRONMENT_PHYSICS[env].groundHeight?.(x, z) ?? 0;
}

export function resolveCollision(
  env: EnvironmentId,
  nextX: number,
  nextZ: number,
  radius = 0.35
): { x: number; z: number } {
  const { bounds, colliders } = ENVIRONMENT_PHYSICS[env];
  let x = Math.max(bounds.minX + radius, Math.min(bounds.maxX - radius, nextX));
  let z = Math.max(bounds.minZ + radius, Math.min(bounds.maxZ - radius, nextZ));

  for (const box of colliders) {
    const closestX = Math.max(box.minX, Math.min(x, box.maxX));
    const closestZ = Math.max(box.minZ, Math.min(z, box.maxZ));
    const dx = x - closestX;
    const dz = z - closestZ;
    const distSq = dx * dx + dz * dz;

    if (distSq < radius * radius) {
      const dist = Math.sqrt(distSq) || 0.0001;
      const overlap = radius - dist;
      x += (dx / dist) * overlap;
      z += (dz / dist) * overlap;
    }
  }

  return { x, z };
}
