"use client";

import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";

/**
 * Locally generated studio lighting (no HDR download needed).
 * A warm marble-coloured dome surrounds the light panels so metals (gold) reflect
 * a bright room instead of black.
 */
export default function Studio({
  accent = "#f3dc98",
  warm = "#ffd9b0",
  dome = "#efe6d4",
  resolution = 128,
}: { accent?: string; warm?: string; dome?: string; resolution?: number }) {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 6, 4]} intensity={1.8} />
      <pointLight position={[-5, -3, 3]} intensity={25} color={warm} />
      <Environment resolution={resolution}>
        <mesh scale={50}>
          <sphereGeometry args={[1, 32, 16]} />
          <meshBasicMaterial color={dome} side={THREE.BackSide} />
        </mesh>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          <Lightformer form="circle" intensity={5} rotation-x={Math.PI / 2} position={[0, 5, -9]} scale={2} />
          <Lightformer form="circle" intensity={3} rotation-y={Math.PI / 2} position={[-5, 1, -1]} scale={2} color={accent} />
          <Lightformer form="rect" intensity={2} rotation-y={-Math.PI / 2} position={[10, 1, 0]} scale={[10, 3, 1]} color="#ffffff" />
          <Lightformer form="ring" color={warm} intensity={4} rotation-y={Math.PI / 2} position={[-10, -2, 0]} scale={6} />
          {/* a dark band gives metal some contrast to read as gold rather than flat yellow */}
          <Lightformer form="rect" intensity={0.8} color="#7a5a22" position={[0, -6, 0]} rotation-x={-Math.PI / 2} scale={[30, 5, 1]} />
        </group>
      </Environment>
    </>
  );
}
