"use client";

import { useEffect, useRef } from "react";

/**
 * Custom cursor
 * - dot follows instantly, ring trails with easing
 * - ring squashes & stretches in the direction of travel (velocity based)
 * - context states driven by `data-cursor` on any element:
 *     "hover"        → filled disc
 *     "text"         → large difference-blend lens (inverts big type)
 *     "canvas"       → dashed spinning crosshair (3D scenes)
 *     "drag:Label"   → coral squircle with label
 *     any other text → lime disc showing that text (e.g. "View")
 *   links/buttons without data-cursor fall back to "hover".
 */
export default function Cursor() {
  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const shapeRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const labelTextRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const root = rootRef.current!;
    const dot = dotRef.current!;
    const ring = ringRef.current!;
    const shape = shapeRef.current!;
    const label = labelRef.current!;
    const labelText = labelTextRef.current!;

    let mx = innerWidth / 2, my = innerHeight / 2;
    let rx = mx, ry = my;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      root.classList.remove("is-hidden");
    };

    const onOver = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (!target || !target.closest) return;
      const el = target.closest<HTMLElement>("[data-cursor]");
      let state = "default";
      let text = "";
      if (el) {
        const v = el.dataset.cursor ?? "";
        if (v === "hover" || v === "text" || v === "canvas") state = v;
        else if (v.startsWith("drag:")) { state = "drag"; text = v.slice(5); }
        else { state = "label"; text = v; }
      } else if (target.closest("a, button")) {
        state = "hover";
      }
      root.dataset.state = state;
      labelText.textContent = text;
    };

    const onDown = () => root.classList.add("is-down");
    const onUp = () => root.classList.remove("is-down");
    const onLeave = () => root.classList.add("is-hidden");

    const loop = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      const dx = mx - rx;
      const dy = my - ry;
      const stretch = Math.min(Math.hypot(dx, dy) / 80, 0.55);
      const angle = Math.atan2(dy, dx);
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      label.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      shape.style.transform = `rotate(${angle}rad) scale(${1 + stretch}, ${1 - stretch * 0.45})`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseover", onOver);
    addEventListener("mousedown", onDown);
    addEventListener("mouseup", onUp);
    document.documentElement.addEventListener("mouseleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
      removeEventListener("mousedown", onDown);
      removeEventListener("mouseup", onUp);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div ref={rootRef} className="cursor is-hidden" data-state="default" aria-hidden="true">
      <div ref={ringRef} className="cursor__ring">
        <div ref={shapeRef} className="cursor__shape" />
      </div>
      <div ref={dotRef} className="cursor__dot" />
      <div ref={labelRef} className="cursor__label">
        <span ref={labelTextRef} />
      </div>
    </div>
  );
}
