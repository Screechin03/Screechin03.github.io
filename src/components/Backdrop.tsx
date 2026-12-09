"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import { onAppLoaded } from "@/lib/loaded";
import { getTier, whenIdle, type Tier } from "@/lib/perf";

/**
 * Living backdrop behind every section (fixed, pointer-events: none, z-index -1).
 *
 *  1. Drafting grid: an architect's grid that drifts with scroll (parallax) and is
 *     revealed in gold around the cursor, like a lamp moved over a drawing table.
 *  2. Colonnade light: slanted shadows of unseen columns sliding slowly across,
 *     as if the sun were moving over an atrium. Dust motes float in the light.
 *  3. Warm light pools: large soft patches of gold / terracotta / laurel drifting.
 *  4. Construction drawing: compass geometry (circle, square, triangle, ticks)
 *     that turns with scroll on top of a very slow constant rotation.
 *  5. Day cycle: the light moves from dawn (top of the page) through noon to dusk
 *     (contact); the column shadows swing from one side to the other like a sundial's.
 *  6. 3D ruins (WebGL, lazy, capable devices only): see three/Ruins.tsx.
 *
 * Cost: every animation is transform/opacity only (compositor), the only per-frame
 * JS is one rAF that runs on scroll / pointer move and then stops.
 */

const GRID = 120; // major grid period (px); minor grid is GRID / 5

// deterministic pseudo-random so server and client render the same motes
function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}
const rand = seeded(7);
const MOTES = Array.from({ length: 26 }, () => ({
  left: rand() * 100,
  top: 30 + rand() * 75,
  size: 1.5 + rand() * 2.5,
  dur: 16 + rand() * 18,
  delay: -rand() * 30,
  drift: (rand() - 0.5) * 80,
}));

const TICKS = Array.from({ length: 60 }, (_, i) => i);

export default function Backdrop() {
  const gridRef = useRef<HTMLDivElement>(null);
  const lampRef = useRef<HTMLDivElement>(null);
  const drawRef = useRef<HTMLDivElement>(null);
  const colRef = useRef<HTMLDivElement>(null);
  const dawnRef = useRef<HTMLDivElement>(null);
  const noonRef = useRef<HTMLDivElement>(null);
  const duskRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const grid = gridRef.current, lamp = lampRef.current, draw = drawRef.current;
    if (!grid || !lamp || !draw) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

    let mx = -999, my = -999, raf = 0, lampOn = false;
    const R = 220; // lamp radius

    const frame = () => {
      raf = 0;
      const y = window.scrollY;
      const off = reduce ? 0 : (y * 0.25) % GRID;
      grid.style.transform = `translate3d(0, ${-off}px, 0)`;
      if (!reduce) draw.style.transform = `rotate(${y * 0.03}deg)`;
      // day cycle: p = 0 dawn → 0.5 noon → 1 dusk
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
      if (dawnRef.current) dawnRef.current.style.opacity = String(1 - ss(0.05, 0.4, p));
      if (noonRef.current) noonRef.current.style.opacity = String(ss(0.15, 0.45, p) * (1 - ss(0.55, 0.85, p)));
      if (duskRef.current) duskRef.current.style.opacity = String(ss(0.6, 0.95, p));
      if (colRef.current) colRef.current.style.transform = `skewX(${reduce ? -14 : 28 - p * 56}deg)`;
      if (lampOn) {
        lamp.style.transform = `translate3d(${mx - R}px, ${my - R}px, 0)`;
        // keep the lamp's grid aligned with the drifting page grid
        lamp.style.backgroundPosition = `${-(mx - R)}px ${-(my - R) - off}px`;
      }
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const onMove = (e: PointerEvent) => {
      mx = e.clientX; my = e.clientY;
      if (!lampOn) { lampOn = true; lamp.classList.add("on"); }
      schedule();
    };
    const onLeave = () => { lampOn = false; lamp.classList.remove("on"); };

    schedule();
    addEventListener("scroll", schedule, { passive: true });
    if (finePointer) {
      addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", schedule);
      removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div className="backdrop" aria-hidden="true">
      {/* 5 · day cycle */}
      <div ref={dawnRef} className="backdrop__sky backdrop__sky--dawn" />
      <div ref={noonRef} className="backdrop__sky backdrop__sky--noon" style={{ opacity: 0 }} />
      <div ref={duskRef} className="backdrop__sky backdrop__sky--dusk" style={{ opacity: 0 }} />

      {/* 3 · warm light pools */}
      <div className="backdrop__pool backdrop__pool--gold" />
      <div className="backdrop__pool backdrop__pool--red" />
      <div className="backdrop__pool backdrop__pool--laurel" />

      {/* 1 · drafting grid + cursor lamp */}
      <div className="backdrop__gridwrap">
        <div ref={gridRef} className="backdrop__grid" />
      </div>
      <div ref={lampRef} className="backdrop__lamp" />

      {/* 4 · construction drawing */}
      <div className="backdrop__draw">
        <div ref={drawRef} className="backdrop__drawturn">
          <svg viewBox="-100 -100 200 200" className="backdrop__drawsvg">
            <circle r="96" />
            <circle r="80" strokeDasharray="1 3" />
            <circle r="56.6" />
            <rect x="-56.6" y="-56.6" width="113.2" height="113.2" transform="rotate(45)" />
            <rect x="-40" y="-40" width="80" height="80" />
            <polygon points="0,-80 69.3,40 -69.3,40" />
            <circle r="40" />
            <line x1="-100" y1="0" x2="100" y2="0" />
            <line x1="0" y1="-100" x2="0" y2="100" />
            {TICKS.map((i) => (
              <line key={i} x1="0" y1={i % 5 ? -92 : -88} x2="0" y2="-96" transform={`rotate(${i * 6})`} />
            ))}
            <text y="-84" textAnchor="middle">I</text>
            <text y="90" textAnchor="middle">VI</text>
          </svg>
        </div>
      </div>

      {/* 6 · 3D ruins */}
      <RuinsLayer />

      {/* 2 · colonnade shadows + dust in the light */}
      <div ref={colRef} className="backdrop__colonnade">
        <div className="backdrop__shadows" />
      </div>
      <div className="backdrop__motes">
        {MOTES.map((m, i) => (
          <span
            key={i}
            style={{
              left: `${m.left}%`, top: `${m.top}%`, width: m.size, height: m.size,
              animationDuration: `${m.dur}s`, animationDelay: `${m.delay}s`,
              ["--dx" as string]: `${m.drift}px`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

type RuinsProps = { tier: Tier; onReady: () => void };

/** Boots the WebGL ruins only on capable devices, after the intro and when the main thread is idle. */
function RuinsLayer() {
  const [Scene, setScene] = useState<ComponentType<RuinsProps> | null>(null);
  const [tier, setTier] = useState<Tier>("none");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = getTier();
    setTier(t);
    if (t === "none") return;
    let alive = true, timer = 0, cancelIdle = () => {};
    const off = onAppLoaded(() => {
      // after the hero's own scene has had its turn
      timer = window.setTimeout(() => {
        cancelIdle = whenIdle(() => {
          import("./three/Ruins").then((m) => { if (alive) setScene(() => m.default); });
        }, 3000);
      }, 2500);
    });
    return () => { alive = false; off(); clearTimeout(timer); cancelIdle(); };
  }, []);

  return (
    <div className={`backdrop__ruins ${ready ? "is-ready" : ""}`}>
      {Scene && <Scene tier={tier} onReady={() => setReady(true)} />}
    </div>
  );
}
