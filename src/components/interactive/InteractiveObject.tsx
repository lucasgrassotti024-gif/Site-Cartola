import { ReactNode, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { InteractiveItem } from '../../core/types';
import { useMuseumStore } from '../../core/store';

interface InteractiveObjectProps {
  item: InteractiveItem;
  position: [number, number, number];
  proximityDistance?: number;
  children: ReactNode;
}

export function InteractiveObject({
  item,
  position,
  proximityDistance = 4.5,
  children,
}: InteractiveObjectProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const [isNear, setIsNear] = useState(false);

  const setHoveredItem = useMuseumStore((s) => s.setHoveredItem);
  const setSelectedItem = useMuseumStore((s) => s.setSelectedItem);
  const hoveredItem = useMuseumStore((s) => s.hoveredItem);
  const isHovered = hoveredItem?.id === item.id;

  useFrame(() => {
    if (!groupRef.current) return;
    const dist = camera.position.distanceTo(groupRef.current.position);
    const near = dist <= proximityDistance;
    if (near !== isNear) {
      setIsNear(near);
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (isNear) {
          setHoveredItem(item);
          document.body.style.cursor = 'pointer';
        }
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        if (hoveredItem?.id === item.id) {
          setHoveredItem(null);
        }
        document.body.style.cursor = 'auto';
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (isNear) {
          setSelectedItem(item);
        }
      }}
    >
      {children}

      {/* Indicação visual discreta de proximidade / foco */}
      {isNear && (
        <pointLight
          position={[0, 0.8, 0.4]}
          color={isHovered ? '#e5c97b' : '#d4af37'}
          intensity={isHovered ? 1.8 : 0.7}
          distance={3}
        />
      )}
    </group>
  );
}
