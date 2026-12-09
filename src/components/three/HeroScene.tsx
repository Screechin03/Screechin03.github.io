"use client";

import { useRef, useState, type ComponentRef, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, MeshDistortMaterial, PerformanceMonitor, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import Studio from "./Studio";
import FlutedDrum from "./FlutedDrum";
import { useSceneVisibility, useWindowPointer } from "./useSceneVisibility";
import type { Tier } from "@/lib/perf";

type Pointer = MutableRefObject<{ x: number; y: number }>;

/* Liquid gold ("aurum") that gets wobblier when you hover it and "pops" on click. */
function Blob({ detail }: { detail: number }) {
  const mesh = useRef<THREE.Mesh>(null);
  const mat = useRef<ComponentRef<typeof MeshDistortMaterial>>(null);
  const [hovered, setHovered] = useState(false);
  const punch = useRef(0);

  useFrame((_, dt) => {
    if (!mat.current || !mesh.current) return;
    punch.current = THREE.MathUtils.damp(punch.current, 0, 4, dt);
    mat.current.distort = THREE.MathUtils.damp(mat.current.distort, (hovered ? 0.62 : 0.4) + punch.current, 4, dt);
    const s = 1 + punch.current * 0.25;
    mesh.current.scale.setScalar(THREE.MathUtils.damp(mesh.current.scale.x, s, 8, dt));
  });

  return (
    <mesh
      ref={mesh}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      onClick={() => (punch.current = 0.6)}
    >
      <sphereGeometry args={[1.3, detail, detail]} />
      <MeshDistortMaterial
        ref={mat}
        color="#d4a843"
        distort={0.4}
        speed={1.6}
        roughness={0.14}
        metalness={1}
        clearcoat={1}
        clearcoatRoughness={0.08}
      />
    </mesh>
  );
}

/* Floating ruins: marble column drums, a laurel-green ring, a terracotta sphere, a bronze wireframe. */
function Satellites() {
  return (
    <>
      <Float speed={1.8} rotationIntensity={1.2} floatIntensity={1.3}>
        <FlutedDrum position={[1.95, 1.05, -0.4]} rotation={[0.5, 0.3, -0.35]} radius={0.42} height={0.62} broken />
      </Float>
      <Float speed={1.4} rotationIntensity={1.4} floatIntensity={1.1}>
        <FlutedDrum position={[-2.05, -0.85, 0.3]} rotation={[-0.4, 0.2, 0.6]} radius={0.38} height={0.5} />
      </Float>
      <Float speed={2.2} rotationIntensity={2} floatIntensity={1.4}>
        <mesh position={[-1.45, 1.35, -0.9]} rotation={[0.9, 0.2, 0]}>
          <torusGeometry args={[0.34, 0.11, 20, 48]} />
          <meshPhysicalMaterial color="#5d7445" roughness={0.3} clearcoat={0.8} />
        </mesh>
      </Float>
      <Float speed={3} rotationIntensity={1} floatIntensity={2}>
        <mesh position={[1.5, -1.35, 0.8]}>
          <sphereGeometry args={[0.26, 24, 24]} />
          <meshPhysicalMaterial color="#a8432a" roughness={0.35} clearcoat={0.6} />
        </mesh>
      </Float>
      <Float speed={1.6} rotationIntensity={3} floatIntensity={1.2}>
        <mesh position={[0.25, -1.8, -1.1]}>
          <icosahedronGeometry args={[0.36, 0]} />
          <meshStandardMaterial color="#8a6a2a" wireframe />
        </mesh>
      </Float>
    </>
  );
}

/* Follows the pointer with damping, drifts up as the hero scrolls away, adapts to viewport size. */
function Rig({ pointer, children }: { pointer: Pointer; children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const { viewport, size } = useThree();

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const narrow = size.width < 900;
    const scroll = typeof window !== "undefined" ? window.scrollY / window.innerHeight : 0;
    const baseX = narrow ? 0 : viewport.width * 0.2;
    const baseY = narrow ? viewport.height * 0.18 : 0.1;
    const scale = narrow ? Math.min(0.75, viewport.width / 6) : Math.min(1.1, viewport.width / 9);

    g.position.x = THREE.MathUtils.damp(g.position.x, baseX + pointer.current.x * 0.35, 3, dt);
    g.position.y = THREE.MathUtils.damp(g.position.y, baseY + pointer.current.y * 0.25 + scroll * viewport.height * 0.45, 3, dt);
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, pointer.current.x * 0.6 + state.clock.elapsedTime * 0.08, 3, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -pointer.current.y * 0.4 + scroll * 0.8, 3, dt);
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, scale * (1 - Math.min(scroll, 1) * 0.25), 4, dt));
  });

  return <group ref={group}>{children}</group>;
}

export default function HeroScene({ tier, onReady }: { tier: Tier; onReady: () => void }) {
  const { ref, visible } = useSceneVisibility<HTMLDivElement>();
  const pointer = useWindowPointer();
  const high = tier === "high";
  const maxDpr = high ? 1.75 : 1.25;
  // Adaptive resolution: PerformanceMonitor watches the real frame rate and scales the
  // pixel ratio down (or back up) so slow GPUs keep a smooth 60fps instead of janking.
  const [dpr, setDpr] = useState(Math.min(maxDpr, typeof window === "undefined" ? 1 : devicePixelRatio));

  return (
    <div ref={ref} className="hero__canvas" data-cursor="canvas">
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={dpr}
        camera={{ position: [0, 0, 6], fov: 40 }}
        gl={{ antialias: high, alpha: true, powerPreference: "high-performance" }}
        onCreated={() => requestAnimationFrame(() => requestAnimationFrame(onReady))}
      >
        <PerformanceMonitor
          bounds={() => [45, 58]}
          flipflops={3}
          onIncline={() => setDpr(maxDpr)}
          onDecline={() => setDpr(1)}
          onFallback={() => setDpr(0.75)}
        />
        <Studio accent="#f3dc98" warm="#ffd9b0" resolution={high ? 128 : 64} />
        <Rig pointer={pointer}>
          <Blob detail={high ? 96 : 56} />
          <Satellites />
        </Rig>
        <Sparkles count={high ? 70 : 30} scale={[10, 6, 4]} size={2.6} speed={0.35} color="#b8892f" opacity={0.8} />
      </Canvas>
    </div>
  );
}
