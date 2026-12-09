"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { ThreeElements } from "@react-three/fiber";

/** A fluted marble column drum: a cylinder whose radius dips into concave flutes. */
export function useFlutedGeometry(radius = 0.5, height = 0.6, flutes = 20) {
  return useMemo(() => {
    const geo = new THREE.CylinderGeometry(radius, radius, height, 160, 1, false);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const r = Math.hypot(v.x, v.z);
      if (r < 1e-4) continue; // cap centres
      const a = Math.atan2(v.z, v.x);
      const groove = Math.pow(Math.abs(Math.sin((a * flutes) / 2)), 0.6); // 0 at ridges, 1 in grooves
      const k = 1 - 0.07 * groove;
      pos.setXYZ(i, v.x * k, v.y, v.z * k);
    }
    geo.computeVertexNormals();
    return geo;
  }, [radius, height, flutes]);
}

export default function FlutedDrum({
  radius = 0.5,
  height = 0.6,
  broken = false,
  ...props
}: { radius?: number; height?: number; broken?: boolean } & ThreeElements["group"]) {
  const geo = useFlutedGeometry(radius, height);
  return (
    <group {...props}>
      <mesh geometry={geo} castShadow>
        <meshPhysicalMaterial color="#f2ece1" roughness={0.38} clearcoat={0.5} clearcoatRoughness={0.4} sheen={0.3} />
      </mesh>
      {broken && (
        <mesh position={[0, height / 2 + 0.02, 0]} rotation={[0.25, 0.4, 0.1]}>
          <cylinderGeometry args={[radius * 0.85, radius * 0.95, 0.08, 9]} />
          <meshStandardMaterial color="#e6dccb" roughness={0.9} flatShading />
        </mesh>
      )}
      {/* gold astragal ring */}
      <mesh position={[0, -height / 2 + 0.03, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 1.02, 0.03, 12, 96]} />
        <meshStandardMaterial color="#c9a14a" metalness={1} roughness={0.25} />
      </mesh>
    </group>
  );
}
