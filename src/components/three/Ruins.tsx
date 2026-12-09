"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { Tier } from "@/lib/perf";

/**
 * Background ruins: broken fluted column drums, Doric capitals, arch fragments,
 * marble shards and a few gold coins, floating in a deep column of space.
 * The camera travels down through them as the page scrolls (so they parallax by depth)
 * and leans with the mouse. All geometry is generated in code — no model downloads.
 * Kept to the sides of the viewport so it never sits behind body text.
 */

const WORLD_DEPTH = 46; // world units travelled from top to bottom of the page
const FOG = "#efe9dd";

function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

/** Fluted drum with a broken, jagged top. */
function makeDrum(height: number, seed: number) {
  const r = rng(seed);
  const g = new THREE.CylinderGeometry(0.55, 0.58, height, 120, 1, false);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const phase = r() * 10, amp = 0.12 + r() * 0.22;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const a = Math.atan2(v.z, v.x);
    const rad = Math.hypot(v.x, v.z);
    if (rad > 0.01) {
      // 20 concave flutes
      const k = 1 - 0.07 * Math.pow(Math.max(0, Math.cos(a * 20)), 2);
      v.x *= k; v.z *= k;
    }
    if (v.y > 0) {
      const jag = Math.sin(a * 3 + phase) * amp + Math.sin(a * 7 + phase * 2) * amp * 0.4;
      v.y += rad > 0.01 ? jag : 0;
    }
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

function makeCapital() {
  const echinus = new THREE.CylinderGeometry(0.78, 0.55, 0.32, 64);
  echinus.translate(0, 0.16, 0);
  const abacus = new THREE.BoxGeometry(1.75, 0.24, 1.75);
  abacus.translate(0, 0.44, 0);
  const neck = new THREE.CylinderGeometry(0.55, 0.55, 0.3, 64);
  neck.translate(0, -0.15, 0);
  return [echinus, abacus, neck];
}

function makeArch() {
  // a broken voussoir arc with a squared cross-section
  return new THREE.TorusGeometry(1.5, 0.24, 4, 28, Math.PI * 0.62);
}

type Piece = {
  kind: "drum" | "capital" | "arch" | "shard" | "coin";
  pos: [number, number, number];
  rot: [number, number, number];
  spin: [number, number, number];
  scale: number;
  bob: number;
  seed: number;
};

function layout(count: number): Piece[] {
  const r = rng(2026);
  const kinds: Piece["kind"][] = ["drum", "shard", "capital", "coin", "arch", "shard", "drum", "shard", "coin"];
  return Array.from({ length: count }, (_, i) => {
    const side = i % 2 === 0 ? -1 : 1;
    const kind = kinds[i % kinds.length];
    return {
      kind,
      pos: [side * (3.6 + r() * 2.6), -2 - (i / count) * WORLD_DEPTH - r() * 2, -2 - r() * 6],
      rot: [r() * Math.PI, r() * Math.PI, r() * Math.PI],
      spin: [(r() - 0.5) * 0.25, (r() - 0.5) * 0.3, (r() - 0.5) * 0.2].map((s) => (kind === "coin" ? s * 3 : s)) as Piece["spin"],
      scale: kind === "shard" ? 0.35 + r() * 0.5 : kind === "coin" ? 0.9 : 0.7 + r() * 0.5,
      bob: r() * Math.PI * 2,
      seed: 1 + Math.floor(r() * 1000),
    };
  });
}

function Env() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const tex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = tex;
    return () => { tex.dispose(); pmrem.dispose(); scene.environment = null; };
  }, [gl, scene]);
  return null;
}

function Field({ count }: { count: number }) {
  const pieces = useMemo(() => layout(count), [count]);
  const refs = useRef<(THREE.Object3D | null)[]>([]);
  const { camera, size } = useThree();
  const mouse = useRef({ x: 0, y: 0 });

  const mats = useMemo(() => ({
    marble: new THREE.MeshStandardMaterial({ color: "#efe7da", roughness: 0.55, metalness: 0, envMapIntensity: 0.9 }),
    marbleFlat: new THREE.MeshStandardMaterial({ color: "#e6dccb", roughness: 0.7, flatShading: true, envMapIntensity: 0.8 }),
    gold: new THREE.MeshStandardMaterial({ color: "#d4a648", roughness: 0.28, metalness: 1, envMapIntensity: 1.3 }),
  }), []);
  const geos = useMemo(() => ({
    drums: [makeDrum(1.6, 3), makeDrum(1.1, 9), makeDrum(2.1, 17)],
    capital: makeCapital(),
    arch: makeArch(),
    shards: [new THREE.IcosahedronGeometry(0.6, 0), new THREE.DodecahedronGeometry(0.55, 0), new THREE.OctahedronGeometry(0.6, 0)],
    coin: new THREE.CylinderGeometry(0.42, 0.42, 0.07, 48),
  }), []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mouse.current.x = e.clientX / innerWidth - 0.5;
      mouse.current.y = e.clientY / innerHeight - 0.5;
    };
    addEventListener("pointermove", onMove, { passive: true });
    return () => {
      removeEventListener("pointermove", onMove);
      Object.values(mats).forEach((m) => m.dispose());
      [...geos.drums, ...geos.capital, geos.arch, ...geos.shards, geos.coin].forEach((g) => g.dispose());
    };
  }, [mats, geos]);

  // narrow screens: pull the pieces in so they stay in frame (but further back)
  const squeeze = Math.min(1, size.width / size.height / 1.5);

  useFrame((state, dt) => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? scrollY / max : 0;
    const t = state.clock.elapsedTime;
    const targetY = -p * WORLD_DEPTH;
    camera.position.y += (targetY - camera.position.y) * Math.min(1, dt * 4);
    camera.position.x += (mouse.current.x * 0.8 - camera.position.x) * Math.min(1, dt * 2);
    camera.rotation.x = -mouse.current.y * 0.05;
    camera.rotation.y = -mouse.current.x * 0.05;
    pieces.forEach((pc, i) => {
      const o = refs.current[i];
      if (!o) return;
      o.rotation.x += pc.spin[0] * dt;
      o.rotation.y += pc.spin[1] * dt;
      o.rotation.z += pc.spin[2] * dt;
      o.position.y = pc.pos[1] + Math.sin(t * 0.5 + pc.bob) * 0.18;
    });
  });

  return (
    <>
      {pieces.map((pc, i) => {
        const pos: [number, number, number] = [pc.pos[0] * (0.55 + 0.45 * squeeze), pc.pos[1], pc.pos[2] - (1 - squeeze) * 3];
        const common = { ref: (o: THREE.Object3D | null) => { refs.current[i] = o; }, position: pos, rotation: pc.rot, scale: pc.scale };
        if (pc.kind === "drum") return <mesh key={i} {...common} geometry={geos.drums[pc.seed % 3]} material={mats.marble} />;
        if (pc.kind === "arch") return <mesh key={i} {...common} geometry={geos.arch} material={mats.marble} />;
        if (pc.kind === "shard") return <mesh key={i} {...common} geometry={geos.shards[pc.seed % 3]} material={mats.marbleFlat} />;
        if (pc.kind === "coin") return <mesh key={i} {...common} geometry={geos.coin} material={mats.gold} />;
        return (
          <group key={i} {...common}>
            {geos.capital.map((g, j) => <mesh key={j} geometry={g} material={mats.marble} />)}
          </group>
        );
      })}
    </>
  );
}

export default function Ruins({ tier, onReady }: { tier: Tier; onReady: () => void }) {
  const high = tier === "high";
  // the hero has its own WebGL scene: don't render the ruins while the hero fills the screen
  const [active, setActive] = useState(false);
  useEffect(() => {
    const check = () => setActive(scrollY > innerHeight * 0.6);
    check();
    addEventListener("scroll", check, { passive: true });
    return () => removeEventListener("scroll", check);
  }, []);

  return (
    <Canvas
      className={active ? "is-active" : ""}
      frameloop={active ? "always" : "never"}
      dpr={high ? [1, 1.5] : 1}
      gl={{ antialias: high, alpha: true, powerPreference: "low-power" }}
      camera={{ fov: 38, position: [0, 0, 10], near: 0.1, far: 40 }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        scene.fog = new THREE.Fog(FOG, 10, 24);
        onReady();
      }}
    >
      <Env />
      <directionalLight position={[-4, 6, 5]} intensity={1.4} color="#fff2d6" />
      <Field count={high ? 22 : 12} />
    </Canvas>
  );
}
