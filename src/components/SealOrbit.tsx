"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import { profile, type Seal } from "@/lib/data";
import { clamp, lerp } from "@/lib/loaded";
import portrait from "../../public/me.jpg";

const TAU = Math.PI * 2;
/** shortest signed distance between two angles */
const angleDiff = (a: number, b: number) => ((((b - a) % TAU) + TAU + Math.PI) % TAU) - Math.PI;

/**
 * Soft skills as wax seals orbiting a 3D portrait medallion.
 *
 * - One shared preserve-3d space: seals travel a tilted elliptical ring (x, y, z), so the
 *   browser depth-sorts them — they genuinely pass *behind* the medallion.
 * - The medallion is layered in depth (gold edge stack → photo → laurel in front) and tilts
 *   toward the pointer, giving real parallax.
 * - Drag anywhere to spin the ring (with inertia); click / focus a seal to bring it to the front;
 *   hovering a seal eases the orbit to a stop. Everything is transform/opacity only, driven by
 *   one rAF loop that sleeps while the section is off-screen.
 */
export default function SealOrbit({ items }: { items: Seal[] }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const medRef = useRef<HTMLDivElement>(null);
  const sealRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const st = useRef({
    angle: 0, vel: 0, target: null as number | null,
    hovered: false, dragging: false, moved: 0, lastX: 0,
    tx: 0, ty: 0, rx: 0, ry: 0,
  });
  const n = items.length;
  const step = TAU / n;

  useEffect(() => {
    const stage = stageRef.current;
    const med = medRef.current;
    if (!stage || !med) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const base = reduce ? 0 : 0.0042;
    const s = st.current;
    s.vel = base;

    let W = stage.clientWidth;
    let H = stage.clientHeight;
    const ro = new ResizeObserver(() => {
      W = stage.clientWidth;
      H = stage.clientHeight;
    });
    ro.observe(stage);

    let raf = 0;
    let visible = false;
    const frame = () => {
      if (s.target !== null) {
        const d = angleDiff(s.angle, s.target);
        s.angle += d * 0.09;
        if (Math.abs(d) < 0.002) s.target = null;
      } else if (!s.dragging) {
        s.vel = lerp(s.vel, s.hovered ? 0 : base, s.hovered ? 0.12 : 0.025);
        s.angle += s.vel;
      }
      s.rx = lerp(s.rx, s.tx, 0.08);
      s.ry = lerp(s.ry, s.ty, 0.08);
      med.style.transform = `rotateX(${s.ry.toFixed(2)}deg) rotateY(${s.rx.toFixed(2)}deg)`;
      med.style.setProperty("--gx", `${50 + s.rx * 2.4}%`);
      med.style.setProperty("--gy", `${40 - s.ry * 2.4}%`);

      const seal = clamp(W * 0.17, 74, 104);
      const rx = W / 2 - seal * 0.55;
      const rz = rx * 0.8;
      const ry = H * 0.17;
      for (let i = 0; i < n; i++) {
        const el = sealRefs.current[i];
        if (!el) continue;
        const th = s.angle + i * step;
        const front = Math.cos(th); // 1 = nearest the viewer
        const x = Math.sin(th) * rx;
        const y = front * ry;
        const z = front * rz;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px)`;
        el.style.opacity = (0.5 + 0.5 * ((front + 1) / 2)).toFixed(3);
        el.style.zIndex = String(Math.round(front * 100) + 100); // fallback stacking if 3D is flattened
      }
      if (visible) raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(frame);
    }, { rootMargin: "100px" });
    io.observe(stage);
    frame(); // place everything once, even before it scrolls into view

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, [n, step]);

  /* ---------- pointer: tilt + drag-to-spin ---------- */
  const onPointerDown = (e: React.PointerEvent) => {
    const s = st.current;
    s.dragging = true;
    s.moved = 0;
    s.lastX = e.clientX;
    s.target = null;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const s = st.current;
    const r = stageRef.current!.getBoundingClientRect();
    s.tx = ((e.clientX - r.left) / r.width - 0.5) * 26;
    s.ty = -((e.clientY - r.top) / r.height - 0.5) * 18;
    if (!s.dragging) return;
    const dx = e.clientX - s.lastX;
    s.lastX = e.clientX;
    s.moved += Math.abs(dx);
    if (s.moved > 4) {
      if (s.moved - Math.abs(dx) <= 4) stageRef.current!.setPointerCapture(e.pointerId);
      s.angle += dx * 0.009;
      s.vel = dx * 0.009;
    }
  };
  const endDrag = () => {
    st.current.dragging = false;
  };
  const onLeave = () => {
    const s = st.current;
    s.tx = 0;
    s.ty = 0;
    s.hovered = false;
    s.dragging = false;
  };
  const bringToFront = (i: number) => {
    const s = st.current;
    if (s.moved > 4) return; // that was a drag, not a click
    s.target = s.angle + angleDiff(s.angle, -i * step);
  };

  return (
    <div
      ref={stageRef}
      className="vorbit"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={onLeave}
      data-cursor="drag:Spin"
    >
      <div className="vorbit__space">
        <div
          ref={medRef}
          className="medallion"
          aria-label={`${profile.firstName} ${profile.lastName}`}
          role="img"
          data-cursor="canvas"
        >
          {Array.from({ length: 8 }, (_, k) => (
            <span key={k} className="medallion__edge" style={{ "--z": `${k - 7}px` } as CSSProperties} />
          ))}
          {/* gold disc with the recessed photo */}
          <div className="medallion__face">
            <div className="medallion__photo">
              <Image src={portrait} alt="" sizes="(max-width: 900px) 45vw, 260px" placeholder="blur" draggable={false} />
            </div>
            <span className="medallion__glint" />
          </div>
          {/* raised inscribed rim, floating in front of the photo for parallax */}
          <div className="medallion__rim">
            <svg viewBox="0 0 200 200" className="medallion__ring" aria-hidden="true">
              <defs>
                <path id="medRing" d="M100,100 m-87,0 a87,87 0 1,1 174,0 a87,87 0 1,1 -174,0" />
              </defs>
              <text>
                <textPath href="#medRing" textLength="540">
                  {`${profile.firstName} ${profile.lastName}`.toUpperCase()} · SOFTWARE ENGINEER · MMXXVI ·
                </textPath>
              </text>
            </svg>
          </div>
        </div>

        {items.map((seal, i) => {
          const longest = Math.max(...seal.label.split(/\s+/).map((w) => w.length));
          // font as a fraction of the seal's size so long words always fit the inner ring
          const ratio = Math.min(0.092, 0.79 / (longest * 0.8));
          return (
            <button
              key={seal.label}
              ref={(el) => { sealRefs.current[i] = el; }}
              type="button"
              className="seal vorbit__seal"
              style={{ "--r": `${seal.rotate}deg`, "--tone": seal.tone, "--fsr": ratio.toFixed(4) } as CSSProperties}
              onPointerEnter={() => { st.current.hovered = true; }}
              onPointerLeave={() => { st.current.hovered = false; }}
              onFocus={() => { st.current.moved = 0; bringToFront(i); }}
              onClick={() => bringToFront(i)}
              data-cursor="hover"
            >
              <span>{seal.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
