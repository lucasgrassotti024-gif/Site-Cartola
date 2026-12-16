import { BoundingBox2D } from '../types';

export const WORLD_BOUNDS: BoundingBox2D = {
  minX: -10.2,
  maxX: 10.2,
  minZ: -17,
  maxZ: 14,
};

export const STATIC_COLLIDERS: BoundingBox2D[] = [
  // Banco de madeira na calçada direita
  { minX: 6.8, maxX: 8.1, minZ: 0.3, maxZ: 2.7 },
  // Árvore na calçada esquerda
  { minX: -9.3, maxX: -8.3, minZ: -4.5, maxZ: -3.5 },
];

export function resolveCollision(
  nextX: number,
  nextZ: number,
  radius = 0.55,
  colliders: BoundingBox2D[] = STATIC_COLLIDERS,
  bounds: BoundingBox2D = WORLD_BOUNDS
): { x: number; z: number } {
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
