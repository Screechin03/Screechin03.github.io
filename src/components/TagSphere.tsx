"use client";

import { useEffect, useRef } from "react";

/**
 * A CSS-3D sphere of tags (no WebGL): points on a Fibonacci sphere, rotated per-frame
 * and projected with depth-based scale/opacity. Drift follows the pointer; drag to spin with inertia.
 */
export default function TagSphere({ tags }: { tags: string[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const tagRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const el = wrap.current!;
    const n = tags.length;
    const golden = Math.PI * (3 - Math.sqrt(5));
    const points = tags.map((_, i) => {
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = golden * i;
      return { x: Math.cos(theta) * r, y, z: Math.sin(theta) * r };
    });

    let radius = 200;
    const measure = () => {
      const r = el.getBoundingClientRect();
      radius = Math.min(r.width, r.height) * 0.4;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);

    let ax = 0, ay = 0;            // current rotation
    let vx = 0.002, vy = 0.004;    // angular velocity
    let tx = 0.002, ty = 0.004;    // target velocity from hover
    let dragging = false;
    let lastX = 0, lastY = 0;
    let visible = true;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      if (dragging) {
        vy = (e.clientX - lastX) * 0.005;
        vx = -(e.clientY - lastY) * 0.005;
        lastX = e.clientX;
        lastY = e.clientY;
        return;
      }
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      ty = px * 0.03;
      tx = -py * 0.03;
    };
    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      el.setPointerCapture(e.pointerId);
    };
    const onUp = () => (dragging = false);
    const onLeave = () => { tx = 0.002; ty = 0.004; };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("pointerleave", onLeave);

    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting));
    io.observe(el);

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      if (!dragging) {
        vx += (tx - vx) * 0.04;
        vy += (ty - vy) * 0.04;
      }
      ax += vx;
      ay += vy;
      const sx = Math.sin(ax), cx = Math.cos(ax), sy = Math.sin(ay), cy = Math.cos(ay);
      points.forEach((p, i) => {
        const node = tagRefs.current[i];
        if (!node) return;
        // rotate around Y then X
        const x1 = p.x * cy + p.z * sy;
        const z1 = -p.x * sy + p.z * cy;
        const y2 = p.y * cx - z1 * sx;
        const z2 = p.y * sx + z1 * cx;
        const depth = (z2 + 1) / 2; // 0 (back) .. 1 (front)
        const scale = 0.55 + depth * 0.65;
        node.style.transform = `translate(-50%, -50%) translate3d(${x1 * radius}px, ${y2 * radius}px, 0) scale(${scale})`;
        node.style.opacity = String(0.18 + depth * 0.82);
        node.style.zIndex = String(Math.round(depth * 100));
        node.style.filter = depth < 0.35 ? `blur(${(0.35 - depth) * 6}px)` : "none";
      });
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [tags]);

  return (
    <div ref={wrap} className="sphere" data-cursor="drag:Spin" aria-label={`Tools: ${tags.join(", ")}`}>
      <div className="sphere__core" />
      {tags.map((t, i) => (
        <span key={t} ref={(n) => { tagRefs.current[i] = n; }} className="sphere__tag" aria-hidden="true">
          {t}
        </span>
      ))}
    </div>
  );
}
